package dev.atishlabs.api.feedback;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

interface FeedbackRepository extends JpaRepository<Feedback, Long> {

	Page<Feedback> findAllByOrderByCreatedAtDescIdDesc(Pageable pageable);

	Page<Feedback> findByReadAtIsNullOrderByCreatedAtDescIdDesc(Pageable pageable);

	long countByReadAtIsNull();

}
