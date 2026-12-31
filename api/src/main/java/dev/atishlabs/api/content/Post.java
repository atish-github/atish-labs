package dev.atishlabs.api.content;

import java.time.Instant;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
class Post {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	private String slug;

	private String title;

	private String topic;

	private String summary;

	private String bodyMarkdown;

	private Instant publishedAt;

	private Instant createdAt;

	private Instant updatedAt;

	protected Post() {
	}

	Post(PostForm form, Instant now) {
		this.createdAt = now;
		edit(form, now);
	}

	void edit(PostForm form, Instant now) {
		this.slug = form.slug();
		this.title = form.title();
		this.topic = form.topic();
		this.summary = form.summary();
		this.bodyMarkdown = form.bodyMarkdown();
		this.updatedAt = now;
	}

	void publish(Instant now) {
		if (this.publishedAt == null) {
			this.publishedAt = now;
		}
	}

	void unpublish() {
		this.publishedAt = null;
	}

	Long getId() {
		return this.id;
	}

	String getSlug() {
		return this.slug;
	}

	String getTitle() {
		return this.title;
	}

	String getTopic() {
		return this.topic;
	}

	String getSummary() {
		return this.summary;
	}

	String getBodyMarkdown() {
		return this.bodyMarkdown;
	}

	Instant getPublishedAt() {
		return this.publishedAt;
	}

	Instant getUpdatedAt() {
		return this.updatedAt;
	}

}
