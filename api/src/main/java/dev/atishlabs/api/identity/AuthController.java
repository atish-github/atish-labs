package dev.atishlabs.api.identity;

import java.time.Duration;
import java.util.Optional;

import dev.atishlabs.api.identity.TokenService.Tokens;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
class AuthController {

	static final String REFRESH_COOKIE = "refresh_token";

	private final AppUserRepository users;

	private final PasswordEncoder passwords;

	private final TokenService tokens;

	private final AuthProperties auth;

	/** Compared when the user is unknown, so both cases take equally long. */
	private final String decoyHash;

	AuthController(AppUserRepository users, PasswordEncoder passwords, TokenService tokens, AuthProperties auth) {
		this.users = users;
		this.passwords = passwords;
		this.tokens = tokens;
		this.auth = auth;
		this.decoyHash = passwords.encode("decoy");
	}

	// BCrypt reads at most 72 bytes, and longer input would only cost time
	record Login(@NotBlank @Size(max = 100) String username, @NotBlank @Size(max = 72) String password) {
	}

	record AccessToken(String accessToken) {
	}

	/** Gives the browser its CSRF cookie before the first refresh. */
	@GetMapping("/csrf")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	void csrf() {
	}

	@PostMapping("/login")
	ResponseEntity<AccessToken> login(@Valid @RequestBody Login login) {
		var user = this.users.findByUsername(login.username());
		var hash = user.map(AppUser::getPasswordHash).orElse(this.decoyHash);
		var matches = this.passwords.matches(login.password(), hash);
		return respond(user.filter(u -> matches).map(this.tokens::startSession));
	}

	@PostMapping("/refresh")
	ResponseEntity<AccessToken> refresh(@CookieValue(name = REFRESH_COOKIE, required = false) String token) {
		return respond(Optional.ofNullable(token).flatMap(this.tokens::refresh));
	}

	@PostMapping("/logout")
	ResponseEntity<Void> logout(@CookieValue(name = REFRESH_COOKIE, required = false) String token) {
		if (token != null) {
			this.tokens.endSession(token);
		}
		return ResponseEntity.noContent().header(HttpHeaders.SET_COOKIE, cookie("", Duration.ZERO)).build();
	}

	private ResponseEntity<AccessToken> respond(Optional<Tokens> tokens) {
		return tokens
			.map(t -> ResponseEntity.ok()
				.header(HttpHeaders.SET_COOKIE, cookie(t.refreshToken(), this.auth.refreshTokenTtl()))
				.body(new AccessToken(t.accessToken())))
			.orElseGet(() -> ResponseEntity.status(HttpStatus.UNAUTHORIZED).build());
	}

	private static String cookie(String value, Duration maxAge) {
		return ResponseCookie.from(REFRESH_COOKIE, value)
			.httpOnly(true)
			.secure(true)
			.sameSite("Strict")
			.path("/api/auth")
			.maxAge(maxAge)
			.build()
			.toString();
	}

}
