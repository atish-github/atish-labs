package dev.atishlabs.api.identity;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {

	/** Locked, so two requests cannot both see the token as unused. */
	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("select t from RefreshToken t where t.tokenHash = :hash")
	Optional<RefreshToken> findForUse(String hash);

	@Modifying
	@Query("delete from RefreshToken t where t.family = :family")
	void deleteFamily(UUID family);

	@Modifying
	@Query("delete from RefreshToken t where t.expiresAt < :now")
	void deleteExpired(Instant now);

}
