package dev.atishlabs.api.visitors;

import dev.atishlabs.api.visitors.VisitorService.Counts;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
class VisitController {

	private final VisitorService visitors;

	VisitController(VisitorService visitors) {
		this.visitors = visitors;
	}

	/** Called once each time the site is opened. */
	@PostMapping("/api/visits")
	Counts visit(HttpServletRequest request) {
		this.visitors.record(request.getRemoteAddr());
		return this.visitors.counts();
	}

}
