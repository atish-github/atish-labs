package dev.atishlabs.api.identity;

import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
class RefreshToken {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	private AppUser user;

	private UUID family;

	@JdbcTypeCode(SqlTypes.CHAR)
	private String tokenHash;

	private Instant expiresAt;

	private Instant usedAt;

	protected RefreshToken() {
	}

	RefreshToken(AppUser user, UUID family, String tokenHash, Instant expiresAt) {
		this.user = user;
		this.family = family;
		this.tokenHash = tokenHash;
		this.expiresAt = expiresAt;
	}

	void markUsed(Instant now) {
		if (this.usedAt == null) {
			this.usedAt = now;
		}
	}

	AppUser getUser() {
		return this.user;
	}

	UUID getFamily() {
		return this.family;
	}

	Instant getExpiresAt() {
		return this.expiresAt;
	}

	Instant getUsedAt() {
		return this.usedAt;
	}

}
