package dev.atishlabs.api.identity;

import java.time.Duration;
import java.util.List;

import com.nimbusds.jose.jwk.source.ImmutableSecret;
import dev.atishlabs.api.shared.CorrelationIdFilter;
import dev.atishlabs.api.shared.RateLimitFilter;
import dev.atishlabs.api.shared.RateLimitFilter.Rule;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.context.SecurityContextHolderFilter;
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher;
import org.springframework.security.web.util.matcher.OrRequestMatcher;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.CorsFilter;

@Configuration(proxyBeanMethods = false)
@EnableConfigurationProperties(AuthProperties.class)
class SecurityConfig {

	static final List<Rule> RATE_LIMITS = List.of(new Rule("/api/auth/login", 5, Duration.ofMinutes(1)),
			new Rule("/api/feedback", 5, Duration.ofMinutes(10)));

	@Bean
	SecurityFilterChain api(HttpSecurity http, JwtDecoder decoder) throws Exception {
		var path = PathPatternRequestMatcher.withDefaults();
		return http.securityMatcher("/api/**")
			.sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
			.cors(Customizer.withDefaults())
			// CSRF only where the browser sends a cookie by itself
			.csrf(c -> c.spa()
				.requireCsrfProtectionMatcher(new OrRequestMatcher(path.matcher(HttpMethod.POST, "/api/auth/refresh"),
						path.matcher(HttpMethod.POST, "/api/auth/logout"))))
			// Created with new: a Filter bean would also run outside this chain
			.addFilterBefore(new CorrelationIdFilter(), SecurityContextHolderFilter.class)
			.addFilterAfter(new RateLimitFilter(RATE_LIMITS), CorsFilter.class)
			.addFilterBefore(new JwtAuthFilter(decoder), UsernamePasswordAuthenticationFilter.class)
			.exceptionHandling(e -> e.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
			.authorizeHttpRequests(a -> a.requestMatchers(HttpMethod.GET, "/api/posts/**")
				.permitAll()
				.requestMatchers("/api/auth/**")
				.permitAll()
				.requestMatchers(HttpMethod.POST, "/api/feedback", "/api/visits")
				.permitAll()
				.requestMatchers("/api/admin/**")
				.hasRole("ADMIN")
				.anyRequest()
				.denyAll()) // closed by default
			.build();
	}

	/** Site and API share one origin, so no other origin is allowed. */
	@Bean
	CorsConfigurationSource corsConfigurationSource() {
		return new UrlBasedCorsConfigurationSource();
	}

	@Bean
	PasswordEncoder passwordEncoder() {
		return PasswordEncoderFactories.createDelegatingPasswordEncoder(); // BCrypt, upgradable
	}

	@Bean
	JwtEncoder jwtEncoder(AuthProperties auth) {
		return new NimbusJwtEncoder(new ImmutableSecret<>(auth.signingKey()));
	}

	@Bean
	JwtDecoder jwtDecoder(AuthProperties auth) {
		var decoder = NimbusJwtDecoder.withSecretKey(auth.signingKey()).macAlgorithm(MacAlgorithm.HS256).build();
		decoder.setJwtValidator(JwtValidators.createDefaultWithIssuer(TokenService.ISSUER));
		return decoder;
	}

}
