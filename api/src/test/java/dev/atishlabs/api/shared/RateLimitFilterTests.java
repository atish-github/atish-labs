package dev.atishlabs.api.shared;

import java.time.Duration;
import java.util.List;

import dev.atishlabs.api.shared.RateLimitFilter.Rule;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import static org.assertj.core.api.Assertions.assertThat;

class RateLimitFilterTests {

	private final RateLimitFilter filter = new RateLimitFilter(
			List.of(new Rule("/login", 2, Duration.ofMinutes(1)), new Rule("/feedback", 2, Duration.ofMinutes(1))));

	@Test
	void refusesOnceTheLimitIsUsedUp() throws Exception {
		assertThat(call("POST", "/login", "203.0.113.1").getStatus()).isEqualTo(200);
		assertThat(call("POST", "/login", "203.0.113.1").getStatus()).isEqualTo(200);
		var refused = call("POST", "/login", "203.0.113.1");
		assertThat(refused.getStatus()).isEqualTo(429);
		assertThat(Integer.parseInt(refused.getHeader("Retry-After"))).isBetween(1, 60);
	}

	@Test
	void countsEachAddressAndPathSeparately() throws Exception {
		exhaust("/login", "203.0.113.1");
		assertThat(call("POST", "/login", "203.0.113.2").getStatus()).isEqualTo(200);
		assertThat(call("POST", "/feedback", "203.0.113.1").getStatus()).isEqualTo(200);
	}

	@Test
	void ignoresOtherRequests() throws Exception {
		exhaust("/login", "203.0.113.1");
		assertThat(call("GET", "/login", "203.0.113.1").getStatus()).isEqualTo(200);
		assertThat(call("POST", "/other", "203.0.113.1").getStatus()).isEqualTo(200);
	}

	@Test
	void countsAnIpv6NetworkAsOneClient() throws Exception {
		exhaust("/login", "2001:db8:1:2::1");
		assertThat(call("POST", "/login", "2001:db8:1:2:ffff::9").getStatus()).isEqualTo(429);
		assertThat(call("POST", "/login", "2001:db8:1:3::1").getStatus()).isEqualTo(200);
	}

	private void exhaust(String path, String address) throws Exception {
		call("POST", path, address);
		call("POST", path, address);
	}

	private MockHttpServletResponse call(String method, String path, String address) throws Exception {
		var request = new MockHttpServletRequest(method, path);
		request.setRemoteAddr(address);
		var response = new MockHttpServletResponse();
		this.filter.doFilter(request, response, new MockFilterChain());
		return response;
	}

}
