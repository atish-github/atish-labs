package dev.atishlabs.api.feedback;

import java.time.Instant;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
class Feedback {

	enum Type {

		CONTENT_REQUEST, FEEDBACK, MESSAGE

	}

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Enumerated(EnumType.STRING)
	private Type type;

	private String message;

	private String name;

	private String email;

	private Instant createdAt;

	private Instant readAt;

	protected Feedback() {
	}

	Feedback(Type type, String message, String name, String email) {
		this.type = type;
		this.message = message;
		this.name = name;
		this.email = email;
		this.createdAt = Instant.now();
	}

	void markRead() {
		if (this.readAt == null) {
			this.readAt = Instant.now();
		}
	}

	Long getId() {
		return this.id;
	}

	Type getType() {
		return this.type;
	}

	String getMessage() {
		return this.message;
	}

	String getName() {
		return this.name;
	}

	String getEmail() {
		return this.email;
	}

	Instant getCreatedAt() {
		return this.createdAt;
	}

	Instant getReadAt() {
		return this.readAt;
	}

}
