package dev.atishlabs.api.shared;

import java.time.OffsetDateTime;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** Proves the whole path works: browser, API and database. */
@RestController
class StatusController {

	private final JdbcClient jdbc;

	StatusController(JdbcClient jdbc) {
		this.jdbc = jdbc;
	}

	@GetMapping("/api/status")
	Status status() {
		var databaseTime = jdbc.sql("select now()").query(OffsetDateTime.class).single();
		return new Status("UP", databaseTime);
	}

	record Status(String status, OffsetDateTime databaseTime) {
	}

}
