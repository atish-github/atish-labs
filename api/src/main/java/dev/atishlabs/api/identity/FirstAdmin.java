package dev.atishlabs.api.identity;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

/** There is no public sign-up, so the first admin comes from the settings. */
@Component
class FirstAdmin implements ApplicationRunner {

	private static final Logger log = LoggerFactory.getLogger(FirstAdmin.class);

	private final AppUserRepository users;

	private final PasswordEncoder passwords;

	private final AuthProperties auth;

	FirstAdmin(AppUserRepository users, PasswordEncoder passwords, AuthProperties auth) {
		this.users = users;
		this.passwords = passwords;
		this.auth = auth;
	}

	@Override
	public void run(ApplicationArguments args) {
		if (this.users.count() > 0) {
			return;
		}
		if (!StringUtils.hasText(this.auth.adminUsername()) || !StringUtils.hasText(this.auth.adminPassword())) {
			log.warn("No admin exists. Set ADMIN_USERNAME and ADMIN_PASSWORD, then restart.");
			return;
		}
		if (this.auth.adminPassword().length() < 12) {
			throw new IllegalStateException("ADMIN_PASSWORD must have at least 12 characters");
		}
		this.users.save(new AppUser(this.auth.adminUsername(), this.passwords.encode(this.auth.adminPassword()),
				"ADMIN"));
		log.info("Created the first admin");
	}

}
