import type { ReactNode } from "react";
import styles from "./Card.module.css";

interface Props {
  /** Use "feature" (Nardo) for at most one card per group. */
  variant?: "plain" | "feature";
  /** The card's link covers the whole card. */
  interactive?: boolean;
  children: ReactNode;
}

export function Card({ variant = "plain", interactive = false, children }: Props) {
  return (
    <article
      className={styles.card}
      data-variant={variant}
      data-interactive={interactive || undefined}
    >
      {children}
    </article>
  );
}
