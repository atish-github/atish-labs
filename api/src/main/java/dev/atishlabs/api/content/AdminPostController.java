package dev.atishlabs.api.content;

import java.time.Instant;

import dev.atishlabs.api.shared.PageResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Drafts and published posts; the security chain admits only the admin. */
@RestController
@RequestMapping("/api/admin/posts")
class AdminPostController {

	private final PostService posts;

	AdminPostController(PostService posts) {
		this.posts = posts;
	}

	@GetMapping
	PageResponse<Row> list(@RequestParam(defaultValue = "0") @Min(0) int page,
			@RequestParam(defaultValue = "20") @Min(1) @Max(50) int size) {
		return PageResponse.of(this.posts.all(page, size), Row::of);
	}

	@GetMapping("/{id}")
	Detail get(@PathVariable long id) {
		return Detail.of(this.posts.get(id));
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	Detail create(@Valid @RequestBody PostForm form) {
		return Detail.of(this.posts.create(form));
	}

	@PutMapping("/{id}")
	Detail update(@PathVariable long id, @Valid @RequestBody PostForm form) {
		return Detail.of(this.posts.update(id, form));
	}

	@PostMapping("/{id}/publish")
	Detail publish(@PathVariable long id) {
		return Detail.of(this.posts.setPublished(id, true));
	}

	@PostMapping("/{id}/unpublish")
	Detail unpublish(@PathVariable long id) {
		return Detail.of(this.posts.setPublished(id, false));
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	void delete(@PathVariable long id) {
		this.posts.delete(id);
	}

	record Row(long id, String slug, String title, String topic, Instant publishedAt, Instant updatedAt) {

		static Row of(Post p) {
			return new Row(p.getId(), p.getSlug(), p.getTitle(), p.getTopic(), p.getPublishedAt(), p.getUpdatedAt());
		}

	}

	record Detail(long id, String slug, String title, String topic, String summary, String bodyMarkdown,
			Instant publishedAt) {

		static Detail of(Post p) {
			return new Detail(p.getId(), p.getSlug(), p.getTitle(), p.getTopic(), p.getSummary(),
					p.getBodyMarkdown(), p.getPublishedAt());
		}

	}

}
