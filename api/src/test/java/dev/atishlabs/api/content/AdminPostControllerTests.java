package dev.atishlabs.api.content;

import com.jayway.jsonpath.JsonPath;
import dev.atishlabs.api.ApiTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ApiTest
@WithMockUser(roles = "ADMIN")
class AdminPostControllerTests {

	@Autowired
	MockMvc mvc;

	@Autowired
	PostRepository posts;

	@BeforeEach
	void clear() {
		this.posts.deleteAll();
	}

	@Test
	void aPostGoesLiveAndCanBeTakenDown() throws Exception {
		var id = create("first-post");
		this.mvc.perform(get("/api/posts/first-post")).andExpect(status().isNotFound());

		this.mvc.perform(post("/api/admin/posts/{id}/publish", id)).andExpect(status().isOk());
		this.mvc.perform(get("/api/posts/first-post")).andExpect(status().isOk());

		this.mvc.perform(post("/api/admin/posts/{id}/unpublish", id)).andExpect(status().isOk());
		this.mvc.perform(get("/api/posts/first-post")).andExpect(status().isNotFound());
	}

	@Test
	void editsAndDeletes() throws Exception {
		var id = create("first-post");
		send(put("/api/admin/posts/{id}", id), "renamed").andExpect(status().isOk())
			.andExpect(jsonPath("$.slug").value("renamed"));
		this.mvc.perform(delete("/api/admin/posts/{id}", id)).andExpect(status().isNoContent());
		this.mvc.perform(get("/api/admin/posts/{id}", id)).andExpect(status().isNotFound());
	}

	@Test
	void refusesADuplicateAddress() throws Exception {
		create("taken");
		send(post("/api/admin/posts"), "taken").andExpect(status().isConflict());
	}

	@Test
	void namesTheInvalidField() throws Exception {
		send(post("/api/admin/posts"), "Not A Slug").andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.errors.slug").isNotEmpty());
	}

	@Test
	@WithMockUser(roles = "READER")
	void refusesOtherRoles() throws Exception {
		send(post("/api/admin/posts"), "nope").andExpect(status().isForbidden());
	}

	private int create(String slug) throws Exception {
		var body = send(post("/api/admin/posts"), slug).andExpect(status().isCreated())
			.andReturn()
			.getResponse()
			.getContentAsString();
		return JsonPath.read(body, "$.id");
	}

	private ResultActions send(MockHttpServletRequestBuilder request, String slug) throws Exception {
		return this.mvc.perform(request.contentType(MediaType.APPLICATION_JSON).content("""
				{"title":"Title","slug":"%s","topic":"Java","summary":"Summary","bodyMarkdown":"Body"}
				""".formatted(slug)));
	}

}
