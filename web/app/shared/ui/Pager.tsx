import { useSearchParams } from "react-router";
import { ButtonLink } from "./Button";
import styles from "./Pager.module.css";

/** Links to the previous and next page through ?page=, counted from 1. */
export function Pager({ page, totalPages }: { page: number; totalPages: number }) {
  const [params] = useSearchParams();
  if (totalPages <= 1) return null;

  const to = (target: number) => {
    const next = new URLSearchParams(params);
    next.set("page", String(target + 1));
    return `?${next}`;
  };

  return (
    <nav aria-label="Pages" className={styles.pager}>
      {page > 0 && (
        <ButtonLink variant="ghost" to={to(page - 1)}>
          Previous
        </ButtonLink>
      )}
      <span>
        Page {page + 1} of {totalPages}
      </span>
      {page + 1 < totalPages && (
        <ButtonLink variant="ghost" to={to(page + 1)}>
          Next
        </ButtonLink>
      )}
    </nav>
  );
}
