package dev.atishlabs.api.identity;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Optional;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Issues short-lived access tokens and single-use refresh tokens. */
@Service
@Transactional
class TokenService {

	static final String ISSUER = "atish-labs";

	static final String ROLE_CLAIM = "role";

	/** Two tabs may refresh at the same moment; that is not theft. */
	static final Duration REUSE_GRACE = Duration.ofSeconds(10);

	private static final Logger log = LoggerFactory.getLogger(TokenService.class);

	private final SecureRandom random = new SecureRandom();

	private final RefreshTokenRepository tokens;

	private final JwtEncoder encoder;

	private final AuthProperties auth;

	TokenService(RefreshTokenRepository tokens, JwtEncoder encoder, AuthProperties auth) {
		this.tokens = tokens;
		this.encoder = encoder;
		this.auth = auth;
	}

	record Tokens(String accessToken, String refreshToken) {
	}

	Tokens startSession(AppUser user) {
		this.tokens.deleteExpired(Instant.now());
		return issue(user, UUID.randomUUID());
	}

	/**
	 * Exchanges a refresh token for new tokens. A token that was already exchanged has been
	 * copied by someone, so the whole session ends.
	 */
	Optional<Tokens> refresh(String refreshToken) {
		var now = Instant.now();
		var found = this.tokens.findForUse(hash(refreshToken)).filter(t -> t.getExpiresAt().isAfter(now));
		if (found.isEmpty()) {
			return Optional.empty();
		}
		var token = found.get();
		if (token.getUsedAt() != null && token.getUsedAt().plus(REUSE_GRACE).isBefore(now)) {
			log.warn("Refresh token reused; ending session {}", token.getFamily());
			this.tokens.deleteFamily(token.getFamily());
			return Optional.empty();
		}
		token.markUsed(now);
		return Optional.of(issue(token.getUser(), token.getFamily()));
	}

	void endSession(String refreshToken) {
		this.tokens.findForUse(hash(refreshToken)).ifPresent(t -> this.tokens.deleteFamily(t.getFamily()));
	}

	private Tokens issue(AppUser user, UUID family) {
		var now = Instant.now();
		var claims = JwtClaimsSet.builder()
			.issuer(ISSUER)
			.subject(user.getUsername())
			.claim(ROLE_CLAIM, user.getRole())
			.issuedAt(now)
			.expiresAt(now.plus(this.auth.accessTokenTtl()))
			.build();
		var header = JwsHeader.with(MacAlgorithm.HS256).build();
		var access = this.encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();

		var bytes = new byte[32];
		this.random.nextBytes(bytes);
		var refresh = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
		this.tokens.save(new RefreshToken(user, family, hash(refresh), now.plus(this.auth.refreshTokenTtl())));
		return new Tokens(access, refresh);
	}

	/** The token is 256 random bits, so a fast hash is safe here, unlike for passwords. */
	static String hash(String token) {
		try {
			var digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
			return HexFormat.of().formatHex(digest);
		}
		catch (NoSuchAlgorithmException e) {
			throw new IllegalStateException(e);
		}
	}

}
