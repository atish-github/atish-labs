package dev.atishlabs.api.feedback;

import java.util.concurrent.atomic.AtomicInteger;

import dev.atishlabs.api.ApiTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ApiTest
class FeedbackTests {

	static final AtomicInteger ADDRESS = new AtomicInteger(1);

	@Autowired
	MockMvc mvc;

	@Autowired
	FeedbackRepository feedback;

	final String address = "192.0.2." + ADDRESS.getAndIncrement();

	@BeforeEach
	void clear() {
		this.feedback.deleteAll();
	}

	@Test
	void anyoneCanSendAMessage() throws Exception {
		send("\"type\":\"MESSAGE\",\"message\":\"Hello\",\"name\":\"\",\"email\":\"\"").andExpect(status().isNoContent());
		var saved = this.feedback.findAll().getFirst();
		assertThat(saved.getMessage()).isEqualTo("Hello");
		assertThat(saved.getEmail()).isNull();
	}

	@Test
	void aFilledHoneypotIsDroppedSilently() throws Exception {
		send("\"type\":\"MESSAGE\",\"message\":\"Buy\",\"website\":\"spam.example\"").andExpect(status().isNoContent());
		assertThat(this.feedback.count()).isZero();
	}

	@Test
	void refusesInvalidMessages() throws Exception {
		send("\"type\":\"MESSAGE\",\"message\":\" \",\"email\":\"nope\"").andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.errors.message").isNotEmpty())
			.andExpect(jsonPath("$.errors.email").isNotEmpty());
		send("\"type\":\"OTHER\",\"message\":\"Hello\"").andExpect(status().isBadRequest());
	}

	@Test
	void isRateLimited() throws Exception {
		for (int i = 0; i < 5; i++) {
			send("\"type\":\"MESSAGE\",\"message\":\"Hello\"").andExpect(status().isNoContent());
		}
		send("\"type\":\"MESSAGE\",\"message\":\"Hello\"").andExpect(status().isTooManyRequests());
	}

	@Test
	void visitorsCannotReadTheInbox() throws Exception {
		this.mvc.perform(get("/api/admin/feedback")).andExpect(status().isUnauthorized());
	}

	@Test
	@WithMockUser(roles = "ADMIN")
	void openingAMessageMarksItRead() throws Exception {
		this.feedback.save(new Feedback(Feedback.Type.MESSAGE, "older", null, null));
		var newer = this.feedback.save(new Feedback(Feedback.Type.FEEDBACK, "newer", null, null));

		this.mvc.perform(get("/api/admin/feedback")).andExpect(jsonPath("$.items[0].message").value("newer"));
		this.mvc.perform(patch("/api/admin/feedback/{id}/read", newer.getId()))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.readAt").isNotEmpty());

		this.mvc.perform(get("/api/admin/feedback/unread-count")).andExpect(jsonPath("$.count").value(1));
		this.mvc.perform(get("/api/admin/feedback?unread=true"))
			.andExpect(jsonPath("$.totalItems").value(1))
			.andExpect(jsonPath("$.items[0].message").value("older"));
	}

	private ResultActions send(String fields) throws Exception {
		return this.mvc.perform(post("/api/feedback").with(request -> {
			request.setRemoteAddr(this.address);
			return request;
		}).contentType(MediaType.APPLICATION_JSON).content("{" + fields + "}"));
	}

}
