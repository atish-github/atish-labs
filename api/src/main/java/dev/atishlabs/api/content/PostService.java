package dev.atishlabs.api.content;

import java.time.Instant;

import dev.atishlabs.api.shared.ConflictException;
import dev.atishlabs.api.shared.NotFoundException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
class PostService {

	private final PostRepository posts;

	PostService(PostRepository posts) {
		this.posts = posts;
	}

	@Transactional(readOnly = true)
	Page<Post> published(int page, int size) {
		return this.posts.findPublished(PageRequest.of(page, size));
	}

	@Transactional(readOnly = true)
	Post published(String slug) {
		return this.posts.findBySlugAndPublishedAtIsNotNull(slug).orElseThrow(() -> new NotFoundException("Post"));
	}

	@Transactional(readOnly = true)
	Page<Post> all(int page, int size) {
		return this.posts.findAllByOrderByUpdatedAtDescIdDesc(PageRequest.of(page, size));
	}

	@Transactional(readOnly = true)
	Post get(long id) {
		return this.posts.findById(id).orElseThrow(() -> new NotFoundException("Post"));
	}

	Post create(PostForm form) {
		requireFreeSlug(form.slug(), null);
		return this.posts.save(new Post(form, Instant.now()));
	}

	Post update(long id, PostForm form) {
		requireFreeSlug(form.slug(), id);
		var post = get(id);
		post.edit(form, Instant.now());
		return post;
	}

	Post setPublished(long id, boolean published) {
		var post = get(id);
		if (published) {
			post.publish(Instant.now());
		}
		else {
			post.unpublish();
		}
		return post;
	}

	void delete(long id) {
		this.posts.delete(get(id));
	}

	private void requireFreeSlug(String slug, Long ownId) {
		this.posts.findBySlug(slug).filter(other -> !other.getId().equals(ownId)).ifPresent(other -> {
			throw new ConflictException("Another post already uses this address");
		});
	}

}
