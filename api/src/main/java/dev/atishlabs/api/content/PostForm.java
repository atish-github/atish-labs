package dev.atishlabs.api.content;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

record PostForm(
		@NotBlank @Size(max = 160) String title,
		@NotNull @Size(max = 120) @Pattern(regexp = "[a-z0-9]+(-[a-z0-9]+)*",
				message = "use lower-case letters, digits and single hyphens") String slug,
		@NotBlank @Size(max = 40) String topic,
		@NotBlank @Size(max = 300) String summary,
		@NotBlank @Size(max = 100_000) String bodyMarkdown) {
}
