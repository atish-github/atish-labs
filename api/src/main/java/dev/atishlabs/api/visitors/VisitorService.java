package dev.atishlabs.api.visitors;

import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.Base64;

import javax.crypto.Mac;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import dev.atishlabs.api.shared.RateLimitFilter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;

/** Counts visitors by IP address, but stores only a keyed hash of each address. */
@Service
class VisitorService {

	private static final String HMAC = "HmacSHA256";

	private final JdbcClient jdbc;

	private final SecretKey key;

	VisitorService(JdbcClient jdbc, @Value("${app.visitors.key}") String key) {
		this.jdbc = jdbc;
		this.key = new SecretKeySpec(Base64.getDecoder().decode(key), HMAC);
	}

	record Counts(long total, long today) {
	}

	void record(String address) {
		// Repeat visits on the same day write nothing
		this.jdbc.sql("""
				insert into visitor (id_hash, last_seen) values (:hash, :today)
				on conflict (id_hash) do update set last_seen = excluded.last_seen
				where visitor.last_seen < excluded.last_seen
				""").param("hash", hash(address)).param("today", today()).update();
	}

	Counts counts() {
		return this.jdbc.sql("select count(*) as total, count(*) filter (where last_seen = :today) as today from visitor")
			.param("today", today())
			.query(Counts.class)
			.single();
	}

	/** Without the key, trying every IPv4 address would reveal who a plain hash belongs to. */
	private byte[] hash(String address) {
		try {
			var mac = Mac.getInstance(HMAC);
			mac.init(this.key);
			return mac.doFinal(("visitor:" + RateLimitFilter.client(address)).getBytes(StandardCharsets.UTF_8));
		}
		catch (GeneralSecurityException e) {
			throw new IllegalStateException(e);
		}
	}

	private static LocalDate today() {
		return LocalDate.now(ZoneOffset.UTC);
	}

}
