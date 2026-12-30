package dev.atishlabs.api.shared;

import java.util.List;
import java.util.function.Function;

import org.springframework.data.domain.Page;

/** A stable JSON shape for paged lists, independent of Spring Data's own. */
public record PageResponse<T>(List<T> items, int page, int totalPages, long totalItems) {

	public static <S, T> PageResponse<T> of(Page<S> page, Function<S, T> mapper) {
		return new PageResponse<>(page.getContent().stream().map(mapper).toList(), page.getNumber(),
				page.getTotalPages(), page.getTotalElements());
	}

}
