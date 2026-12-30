package dev.atishlabs.api.content;

import java.time.Instant;

import dev.atishlabs.api.TestcontainersConfiguration;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@Import(TestcontainersConfiguration.class)
@SpringBootTest
@AutoConfigureMockMvc
class PostControllerTests {

	static final Instant DAY = Instant.parse("2026-12-01T09:00:00Z");

	@Autowired
	MockMvc mvc;

	@Autowired
	PostRepository posts;

	@BeforeEach
	void threePosts() {
		this.posts.deleteAll();
		save("older", DAY);
		save("newer", DAY.plusSeconds(60));
		save("draft", null);
	}

	@Test
	void listsPublishedPostsNewestFirst() throws Exception {
		this.mvc.perform(get("/api/posts"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.totalItems").value(2))
			.andExpect(jsonPath("$.items[0].slug").value("newer"))
			.andExpect(jsonPath("$.items[1].slug").value("older"))
			.andExpect(jsonPath("$.items[0].bodyMarkdown").doesNotExist());
	}

	@Test
	void returnsOnePostWithItsBody() throws Exception {
		this.mvc.perform(get("/api/posts/newer"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.bodyMarkdown").value("Body"));
	}

	@Test
	void hidesDrafts() throws Exception {
		this.mvc.perform(get("/api/posts/draft")).andExpect(status().isNotFound());
	}

	@Test
	void rejectsAnOversizedPage() throws Exception {
		this.mvc.perform(get("/api/posts?size=1000")).andExpect(status().isBadRequest());
	}

	private void save(String slug, Instant publishedAt) {
		var post = new Post(new PostForm("Title " + slug, slug, "Java", "Summary", "Body"), DAY);
		if (publishedAt != null) {
			post.publish(publishedAt);
		}
		this.posts.save(post);
	}

}
