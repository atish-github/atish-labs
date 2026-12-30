import { Card } from "../../shared/ui/Card";
import { Button } from "../../shared/ui/Button";
import styles from "./StatusCard.module.css";
import { useGetStatusQuery } from "./statusApi";

export function StatusCard() {
  const { data, isError, isFetching, refetch } = useGetStatusQuery();

  return (
    <Card variant="highlight">
      <h3>API status</h3>
      <p className={styles.message} role="status">
        {isFetching
          ? "Checking the API…"
          : isError
            ? "The API is not reachable."
            : data &&
              `API and database are up. Database time: ${new Date(data.databaseTime).toLocaleTimeString()}`}
      </p>
      <Button variant="ghost" onClick={() => refetch()} disabled={isFetching}>
        Check again
      </Button>
    </Card>
  );
}
