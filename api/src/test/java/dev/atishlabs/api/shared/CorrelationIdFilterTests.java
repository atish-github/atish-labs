package dev.atishlabs.api.shared;

import java.util.concurrent.atomic.AtomicReference;

import org.junit.jupiter.api.Test;
import org.slf4j.MDC;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import static org.assertj.core.api.Assertions.assertThat;

class CorrelationIdFilterTests {

	private final AtomicReference<String> logged = new AtomicReference<>();

	@Test
	void keepsASafeIdAndCleansUpAfterwards() throws Exception {
		assertThat(call("abc-12345")).isEqualTo("abc-12345");
		assertThat(this.logged).hasValue("abc-12345");
		assertThat(MDC.get(CorrelationIdFilter.MDC_KEY)).isNull();
	}

	@Test
	void replacesAMissingOrUnsafeId() throws Exception {
		assertThat(call(null)).hasSize(36);
		assertThat(call("fake\nlog line")).hasSize(36).doesNotContain("\n");
	}

	private String call(String given) throws Exception {
		var request = new MockHttpServletRequest("GET", "/");
		if (given != null) {
			request.addHeader(CorrelationIdFilter.HEADER, given);
		}
		var response = new MockHttpServletResponse();
		new CorrelationIdFilter().doFilter(request, response,
				(req, res) -> this.logged.set(MDC.get(CorrelationIdFilter.MDC_KEY)));
		return response.getHeader(CorrelationIdFilter.HEADER);
	}

}
