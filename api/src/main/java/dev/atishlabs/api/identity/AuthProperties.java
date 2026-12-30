package dev.atishlabs.api.identity;

import java.time.Duration;
import java.util.Base64;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("app.auth")
record AuthProperties(String jwtSecret, Duration accessTokenTtl, Duration refreshTokenTtl, String adminUsername,
		String adminPassword) {

	SecretKey signingKey() {
		var bytes = Base64.getDecoder().decode(this.jwtSecret);
		if (bytes.length < 32) {
			throw new IllegalStateException(
					"JWT_SECRET must be at least 32 random bytes in Base64; create one with: openssl rand -base64 32");
		}
		return new SecretKeySpec(bytes, "HmacSHA256");
	}

}
