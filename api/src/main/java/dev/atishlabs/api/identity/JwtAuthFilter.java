package dev.atishlabs.api.identity;

import java.io.IOException;
import java.util.List;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Turns a valid access token into the current user. A missing or invalid token leaves the
 * request anonymous; AuthorizationFilter then decides whether that is good enough, so
 * public pages keep working with an expired token.
 */
class JwtAuthFilter extends OncePerRequestFilter {

	private static final String PREFIX = "Bearer ";

	private final JwtDecoder decoder;

	JwtAuthFilter(JwtDecoder decoder) {
		this.decoder = decoder;
	}

	@Override
	protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
			throws ServletException, IOException {
		var header = request.getHeader(HttpHeaders.AUTHORIZATION);
		if (header != null && header.startsWith(PREFIX)) {
			authenticate(header.substring(PREFIX.length()));
		}
		chain.doFilter(request, response);
	}

	private void authenticate(String token) {
		try {
			var jwt = this.decoder.decode(token);
			var role = new SimpleGrantedAuthority("ROLE_" + jwt.getClaimAsString(TokenService.ROLE_CLAIM));
			// A new context, never the existing one, which another thread might share
			var context = SecurityContextHolder.createEmptyContext();
			context.setAuthentication(
					UsernamePasswordAuthenticationToken.authenticated(jwt.getSubject(), null, List.of(role)));
			SecurityContextHolder.setContext(context);
		}
		catch (JwtException e) {
			this.logger.debug("Ignoring an invalid access token: " + e.getMessage());
		}
	}

}
