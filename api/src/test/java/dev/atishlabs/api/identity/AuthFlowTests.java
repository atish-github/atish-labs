package dev.atishlabs.api.identity;

import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.atomic.AtomicInteger;

import com.jayway.jsonpath.JsonPath;
import dev.atishlabs.api.ApiTest;
import dev.atishlabs.api.shared.CorrelationIdFilter;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

@ApiTest
class AuthFlowTests {

	/** Exists in no controller: 404 means the request got past the filters. */
	static final String ADMIN_PATH = "/api/admin/nothing-here";

	static final AtomicInteger ADDRESS = new AtomicInteger(1);

	@Autowired
	MockMvc mvc;

	@Autowired
	JwtEncoder encoder;

	@Autowired
	JdbcClient jdbc;

	/** Each test is its own visitor, so tests do not use up each other's rate limit. */
	final String address = "198.51.100." + ADDRESS.getAndIncrement();

	@Test
	void loginOpensTheAdminArea() throws Exception {
		var login = login("admin", "test-only-password");
		assertThat(login.getStatus()).isEqualTo(200);
		assertThat(adminStatus(accessToken(login))).isEqualTo(404);
		assertThat(login.getHeader("Set-Cookie")).isNotNull();
		var cookie = login.getCookie(AuthController.REFRESH_COOKIE);
		assertThat(cookie.isHttpOnly()).isTrue();
		assertThat(cookie.getSecure()).isTrue();
		assertThat(cookie.getAttribute("SameSite")).isEqualTo("Strict");
		assertThat(cookie.getPath()).isEqualTo("/api/auth");
	}

	@Test
	void wrongPasswordAndUnknownUserLookTheSame() throws Exception {
		var wrong = login("admin", "wrong");
		var unknown = login("nobody", "wrong");
		assertThat(wrong.getStatus()).isEqualTo(401);
		assertThat(unknown.getStatus()).isEqualTo(401);
		assertThat(wrong.getContentAsString()).isEqualTo(unknown.getContentAsString());
	}

	@Test
	void loginIsRateLimited() throws Exception {
		for (int i = 0; i < 5; i++) {
			assertThat(login("admin", "wrong").getStatus()).isEqualTo(401);
		}
		var refused = login("admin", "test-only-password");
		assertThat(refused.getStatus()).isEqualTo(429);
		assertThat(refused.getHeader(CorrelationIdFilter.HEADER)).isNotBlank();
	}

	@Test
	void adminNeedsAValidTokenWithTheAdminRole() throws Exception {
		var hour = Duration.ofHours(1);
		assertThat(adminStatus(null)).isEqualTo(401);
		assertThat(adminStatus("not.a.token")).isEqualTo(401);
		assertThat(adminStatus(token(TokenService.ISSUER, "ADMIN", hour) + "x")).isEqualTo(401);
		assertThat(adminStatus(token(TokenService.ISSUER, "ADMIN", hour.negated()))).isEqualTo(401);
		assertThat(adminStatus(token("someone-else", "ADMIN", hour))).isEqualTo(401);
		assertThat(adminStatus(token(TokenService.ISSUER, "READER", hour))).isEqualTo(403);
		assertThat(adminStatus(token(TokenService.ISSUER, "ADMIN", hour))).isEqualTo(404);
	}

	@Test
	void publicPagesWorkWithAnExpiredToken() throws Exception {
		var expired = token(TokenService.ISSUER, "ADMIN", Duration.ofHours(-1));
		var response = this.mvc.perform(get("/api/posts").header("Authorization", "Bearer " + expired)).andReturn();
		assertThat(response.getResponse().getStatus()).isEqualTo(200);
	}

	@Test
	void unknownPathsAreClosed() throws Exception {
		assertThat(this.mvc.perform(get("/api/unknown")).andReturn().getResponse().getStatus()).isEqualTo(401);
	}

	@Test
	void refreshNeedsTheCsrfToken() throws Exception {
		var cookie = login("admin", "test-only-password").getCookie(AuthController.REFRESH_COOKIE);
		var withoutCsrf = this.mvc.perform(post("/api/auth/refresh").cookie(cookie)).andReturn().getResponse();
		assertThat(withoutCsrf.getStatus()).isEqualTo(403);
		assertThat(refresh(cookie).getStatus()).isEqualTo(200);
	}

	@Test
	void refreshRotatesAndStoresOnlyHashes() throws Exception {
		var first = login("admin", "test-only-password").getCookie(AuthController.REFRESH_COOKIE);
		var response = refresh(first);
		var second = response.getCookie(AuthController.REFRESH_COOKIE);
		assertThat(second.getValue()).isNotEqualTo(first.getValue());
		assertThat(adminStatus(accessToken(response))).isEqualTo(404);
		assertThat(storedHashes(second.getValue())).isZero();
		assertThat(storedHashes(TokenService.hash(second.getValue()))).isOne();
	}

	@Test
	void reusingAnOldRefreshTokenEndsTheSession() throws Exception {
		var first = login("admin", "test-only-password").getCookie(AuthController.REFRESH_COOKIE);
		var second = refresh(first).getCookie(AuthController.REFRESH_COOKIE);
		this.jdbc.sql("update refresh_token set used_at = used_at - interval '1 minute' where token_hash = ?")
			.param(TokenService.hash(first.getValue()))
			.update();
		assertThat(refresh(first).getStatus()).isEqualTo(401);
		assertThat(refresh(second).getStatus()).isEqualTo(401);
	}

	@Test
	void twoTabsMayRefreshAtTheSameMoment() throws Exception {
		var first = login("admin", "test-only-password").getCookie(AuthController.REFRESH_COOKIE);
		assertThat(refresh(first).getStatus()).isEqualTo(200);
		assertThat(refresh(first).getStatus()).isEqualTo(200);
	}

	@Test
	void logoutEndsTheSession() throws Exception {
		var cookie = login("admin", "test-only-password").getCookie(AuthController.REFRESH_COOKIE);
		var logout = this.mvc.perform(withCsrf(post("/api/auth/logout"), cookie)).andReturn().getResponse();
		assertThat(logout.getStatus()).isEqualTo(204);
		assertThat(logout.getCookie(AuthController.REFRESH_COOKIE).getMaxAge()).isZero();
		assertThat(refresh(cookie).getStatus()).isEqualTo(401);
	}

	private MockHttpServletResponse login(String username, String password) throws Exception {
		return this.mvc.perform(post("/api/auth/login").with(request -> {
			request.setRemoteAddr(this.address);
			return request;
		})
			.contentType(MediaType.APPLICATION_JSON)
			.content("{\"username\":\"%s\",\"password\":\"%s\"}".formatted(username, password)))
			.andReturn()
			.getResponse();
	}

	private MockHttpServletResponse refresh(Cookie cookie) throws Exception {
		return this.mvc.perform(withCsrf(post("/api/auth/refresh"), cookie)).andReturn().getResponse();
	}

	/** Does what the browser app does: fetch the CSRF cookie, then send it back as a header. */
	private MockHttpServletRequestBuilder withCsrf(MockHttpServletRequestBuilder request, Cookie cookie)
			throws Exception {
		var csrf = this.mvc.perform(get("/api/auth/csrf")).andReturn().getResponse().getCookie("XSRF-TOKEN");
		return request.cookie(cookie, csrf).header("X-XSRF-TOKEN", csrf.getValue());
	}

	private int adminStatus(String token) throws Exception {
		var request = get(ADMIN_PATH);
		if (token != null) {
			request.header("Authorization", "Bearer " + token);
		}
		return this.mvc.perform(request).andReturn().getResponse().getStatus();
	}

	private String token(String issuer, String role, Duration ttl) {
		var expiry = Instant.now().plus(ttl);
		var claims = JwtClaimsSet.builder()
			.issuer(issuer)
			.subject("admin")
			.claim(TokenService.ROLE_CLAIM, role)
			.issuedAt(expiry.minusSeconds(60))
			.expiresAt(expiry)
			.build();
		return this.encoder.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
			.getTokenValue();
	}

	private long storedHashes(String value) {
		return this.jdbc.sql("select count(*) from refresh_token where token_hash = ?")
			.param(value)
			.query(Long.class)
			.single();
	}

	private static String accessToken(MockHttpServletResponse response) throws Exception {
		return JsonPath.read(response.getContentAsString(), "$.accessToken");
	}

}
