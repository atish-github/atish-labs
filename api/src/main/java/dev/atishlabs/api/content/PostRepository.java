package dev.atishlabs.api.content;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

interface PostRepository extends JpaRepository<Post, Long> {

	@Query("select p from Post p where p.publishedAt is not null order by p.publishedAt desc, p.id desc")
	Page<Post> findPublished(Pageable pageable);

	Optional<Post> findBySlugAndPublishedAtIsNotNull(String slug);

	Optional<Post> findBySlug(String slug);

	Page<Post> findAllByOrderByUpdatedAtDescIdDesc(Pageable pageable);

}
