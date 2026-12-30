import type { ReactNode } from "react";
import styles from "./Card.module.css";

interface Props {
  /** Use "feature" (Nardo) for at most one card per group. */
  variant?: "plain" | "feature" | "highlight";
  children: ReactNode;
}

export function Card({ variant = "plain", children }: Props) {
  return (
    <article className={styles.card} data-variant={variant}>
      {children}
    </article>
  );
}
