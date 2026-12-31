import { useEffect, useState } from "react";
import styles from "./VisitorCount.module.css";

interface Counts {
  total: number;
  today: number;
}

/**
 * Records this visit and shows the counts. It sits in the footer, outside the
 * Redux store, so it calls the API itself. If that fails, it shows nothing.
 */
export function VisitorCount() {
  const [counts, setCounts] = useState<Counts>();

  useEffect(() => {
    fetch("/api/visits", { method: "POST" })
      .then((response) => (response.ok ? response.json() : undefined))
      .then(setCounts)
      .catch(() => {});
  }, []);

  if (!counts) return null;
  return (
    <p className={styles.count}>
      Visitors: {counts.total.toLocaleString("en")} total, {counts.today.toLocaleString("en")} today
    </p>
  );
}
