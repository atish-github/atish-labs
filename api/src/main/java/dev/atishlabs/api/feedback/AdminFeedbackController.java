package dev.atishlabs.api.feedback;

import java.time.Instant;

import dev.atishlabs.api.shared.NotFoundException;
import dev.atishlabs.api.shared.PageResponse;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.data.domain.PageRequest;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/feedback")
class AdminFeedbackController {

	private final FeedbackRepository feedback;

	AdminFeedbackController(FeedbackRepository feedback) {
		this.feedback = feedback;
	}

	@GetMapping
	PageResponse<Item> list(@RequestParam(defaultValue = "false") boolean unread,
			@RequestParam(defaultValue = "0") @Min(0) int page,
			@RequestParam(defaultValue = "20") @Min(1) @Max(50) int size) {
		var request = PageRequest.of(page, size);
		return PageResponse.of(unread ? this.feedback.findByReadAtIsNullOrderByCreatedAtDescIdDesc(request)
				: this.feedback.findAllByOrderByCreatedAtDescIdDesc(request), Item::of);
	}

	@GetMapping("/unread-count")
	UnreadCount unreadCount() {
		return new UnreadCount(this.feedback.countByReadAtIsNull());
	}

	@PatchMapping("/{id}/read")
	@Transactional
	public Item markRead(@PathVariable long id) {
		var item = this.feedback.findById(id).orElseThrow(() -> new NotFoundException("Message"));
		item.markRead();
		return Item.of(item);
	}

	record UnreadCount(long count) {
	}

	record Item(long id, Feedback.Type type, String message, String name, String email, Instant createdAt,
			Instant readAt) {

		static Item of(Feedback f) {
			return new Item(f.getId(), f.getType(), f.getMessage(), f.getName(), f.getEmail(), f.getCreatedAt(),
					f.getReadAt());
		}

	}

}
