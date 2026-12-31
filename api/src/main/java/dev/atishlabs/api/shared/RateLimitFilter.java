package dev.atishlabs.api.shared;

import java.io.IOException;
import java.net.InetAddress;
import java.net.UnknownHostException;
import java.time.Duration;
import java.util.Arrays;
import java.util.HexFormat;
import java.util.List;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import io.github.bucket4j.Bucket;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Limits how often one address may call the endpoints that invite abuse. Counts live in
 * memory, which is enough while there is one API instance.
 */
public class RateLimitFilter extends OncePerRequestFilter {

	/** Allows {@code requests} per {@code period} and address for one POST path. */
	public record Rule(String path, int requests, Duration period) {
	}

	private record Key(String path, String client) {
	}

	private final List<Rule> rules;

	private final Cache<Key, Bucket> buckets;

	public RateLimitFilter(List<Rule> rules) {
		this.rules = List.copyOf(rules);
		var longest = rules.stream().map(Rule::period).max(Duration::compareTo).orElse(Duration.ZERO);
		// A bucket idle for a full period is full again, so it can be forgotten
		this.buckets = Caffeine.newBuilder().expireAfterAccess(longest).maximumSize(50_000).build();
	}

	@Override
	protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
			throws ServletException, IOException {
		var rule = ruleFor(request);
		if (rule == null) {
			chain.doFilter(request, response);
			return;
		}
		var bucket = this.buckets.get(new Key(rule.path(), client(request.getRemoteAddr())), key -> newBucket(rule));
		var probe = bucket.tryConsumeAndReturnRemaining(1);
		if (probe.isConsumed()) {
			chain.doFilter(request, response);
			return;
		}
		var seconds = Duration.ofNanos(probe.getNanosToWaitForRefill()).toSeconds() + 1;
		response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
		response.setHeader(HttpHeaders.RETRY_AFTER, String.valueOf(seconds));
		response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
		response.getWriter()
			.write("{\"title\":\"Too Many Requests\",\"status\":429,\"detail\":\"Try again in %d seconds\"}"
				.formatted(seconds));
	}

	private Rule ruleFor(HttpServletRequest request) {
		if (!"POST".equals(request.getMethod())) {
			return null;
		}
		var path = request.getRequestURI().substring(request.getContextPath().length());
		return this.rules.stream().filter(rule -> rule.path().equals(path)).findFirst().orElse(null);
	}

	private static Bucket newBucket(Rule rule) {
		return Bucket.builder()
			.addLimit(limit -> limit.capacity(rule.requests()).refillGreedy(rule.requests(), rule.period()))
			.build();
	}

	/** One IPv6 customer usually controls a whole /64, so that is what gets counted. */
	public static String client(String address) {
		if (address.indexOf(':') < 0) {
			return address;
		}
		try {
			var bytes = InetAddress.getByName(address).getAddress();
			return bytes.length == 16 ? HexFormat.of().formatHex(Arrays.copyOf(bytes, 8)) : address;
		}
		catch (UnknownHostException e) {
			return address;
		}
	}

}
