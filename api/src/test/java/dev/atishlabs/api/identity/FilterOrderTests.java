package dev.atishlabs.api.identity;

import java.util.List;

import dev.atishlabs.api.ApiTest;
import dev.atishlabs.api.shared.CorrelationIdFilter;
import dev.atishlabs.api.shared.RateLimitFilter;
import jakarta.servlet.Filter;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.access.ExceptionTranslationFilter;
import org.springframework.security.web.access.intercept.AuthorizationFilter;
import org.springframework.security.web.authentication.AnonymousAuthenticationFilter;
import org.springframework.security.web.context.SecurityContextHolderFilter;
import org.springframework.security.web.csrf.CsrfFilter;
import org.springframework.security.web.header.HeaderWriterFilter;
import org.springframework.web.filter.CorsFilter;

import static org.assertj.core.api.Assertions.assertThat;

@ApiTest
class FilterOrderTests {

	@Autowired
	SecurityFilterChain chain;

	@Autowired
	List<Filter> filterBeans;

	@Test
	void filtersRunInTheIntendedOrder() {
		assertThat(this.chain.getFilters()).extracting(Object::getClass)
			.asInstanceOf(org.assertj.core.api.InstanceOfAssertFactories.list(Object.class))
			.containsSubsequence(CorrelationIdFilter.class, SecurityContextHolderFilter.class,
					HeaderWriterFilter.class, CorsFilter.class, RateLimitFilter.class, CsrfFilter.class,
					JwtAuthFilter.class, AnonymousAuthenticationFilter.class, ExceptionTranslationFilter.class,
					AuthorizationFilter.class);
	}

	/** A Filter bean is registered with the server too, and would run a second time. */
	@Test
	void ownFiltersAreNotBeans() {
		assertThat(this.filterBeans)
			.noneMatch(f -> f instanceof CorrelationIdFilter || f instanceof RateLimitFilter
					|| f instanceof JwtAuthFilter);
	}

}
