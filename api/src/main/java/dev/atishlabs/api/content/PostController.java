package dev.atishlabs.api.content;

import java.time.Instant;

import dev.atishlabs.api.shared.PageResponse;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Public, read-only: published posts only. */
@RestController
@RequestMapping("/api/posts")
class PostController {

	private final PostService posts;

	PostController(PostService posts) {
		this.posts = posts;
	}

	@GetMapping
	PageResponse<Summary> list(@RequestParam(defaultValue = "0") @Min(0) int page,
			@RequestParam(defaultValue = "9") @Min(1) @Max(50) int size) {
		return PageResponse.of(this.posts.published(page, size), Summary::of);
	}

	@GetMapping("/{slug}")
	Detail get(@PathVariable String slug) {
		return Detail.of(this.posts.published(slug));
	}

	record Summary(String slug, String title, String topic, String summary, Instant publishedAt) {

		static Summary of(Post p) {
			return new Summary(p.getSlug(), p.getTitle(), p.getTopic(), p.getSummary(), p.getPublishedAt());
		}

	}

	record Detail(String slug, String title, String topic, String summary, String bodyMarkdown, Instant publishedAt) {

		static Detail of(Post p) {
			return new Detail(p.getSlug(), p.getTitle(), p.getTopic(), p.getSummary(), p.getBodyMarkdown(),
					p.getPublishedAt());
		}

	}

}
