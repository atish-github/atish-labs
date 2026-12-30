package dev.atishlabs.api.feedback;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
class FeedbackController {

	private final FeedbackRepository feedback;

	FeedbackController(FeedbackRepository feedback) {
		this.feedback = feedback;
	}

	/** {@code website} is a hidden field that only bots fill in. */
	record Form(@NotNull Feedback.Type type, @NotBlank @Size(max = 2000) String message, @Size(max = 100) String name,
			@Email @Size(max = 254) String email, String website) {
	}

	@PostMapping("/api/feedback")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	void send(@Valid @RequestBody Form form) {
		if (StringUtils.hasText(form.website())) {
			return; // same answer as for people, so bots learn nothing
		}
		this.feedback.save(new Feedback(form.type(), form.message().strip(), blankToNull(form.name()),
				blankToNull(form.email())));
	}

	private static String blankToNull(String value) {
		return StringUtils.hasText(value) ? value.strip() : null;
	}

}
