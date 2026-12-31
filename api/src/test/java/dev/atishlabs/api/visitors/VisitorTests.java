package dev.atishlabs.api.visitors;

import java.nio.charset.StandardCharsets;

import dev.atishlabs.api.ApiTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ApiTest
class VisitorTests {

	@Autowired
	MockMvc mvc;

	@Autowired
	JdbcClient jdbc;

	@BeforeEach
	void clear() {
		this.jdbc.sql("delete from visitor").update();
	}

	@Test
	void countsEachAddressOnce() throws Exception {
		visit("203.0.113.1", 1, 1);
		visit("203.0.113.1", 1, 1);
		visit("203.0.113.2", 2, 2);
	}

	@Test
	void countsAnIpv6NetworkAsOneVisitor() throws Exception {
		visit("2001:db8:1:2::1", 1, 1);
		visit("2001:db8:1:2:ffff::9", 1, 1);
		visit("2001:db8:1:3::1", 2, 2);
	}

	@Test
	void earlierVisitorsCountTodayOnlyWhenTheyReturn() throws Exception {
		visit("203.0.113.1", 1, 1);
		this.jdbc.sql("update visitor set last_seen = last_seen - 1").update();
		visit("203.0.113.2", 2, 1);
		visit("203.0.113.1", 2, 2);
	}

	@Test
	void doesNotStoreTheAddress() throws Exception {
		visit("203.0.113.1", 1, 1);
		var stored = this.jdbc.sql("select id_hash from visitor").query(byte[].class).single();
		assertThat(stored).hasSize(32);
		assertThat(new String(stored, StandardCharsets.ISO_8859_1)).doesNotContain("203.0.113.1");
	}

	private void visit(String address, int total, int today) throws Exception {
		this.mvc.perform(post("/api/visits").with(request -> {
			request.setRemoteAddr(address);
			return request;
		}))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.total").value(total))
			.andExpect(jsonPath("$.today").value(today));
	}

}
