import { Link } from "react-router";
import { formatDate } from "../../shared/formatDate";
import { Button } from "../../shared/ui/Button";
import { Card } from "../../shared/ui/Card";
import { useGetPostsQuery } from "./blogApi";
import styles from "./PostList.module.css";

interface Props {
  page?: number;
  size?: number;
  /** One level below the heading above the list */
  titleAs?: "h2" | "h3";
}

export function PostList({ page = 0, size = 9, titleAs: Title = "h3" }: Props) {
  const { data, isError, isLoading, refetch } = useGetPostsQuery({ page, size });

  if (isLoading) return <p role="status">Loading posts…</p>;
  if (isError || !data) {
    return (
      <div className={styles.error} role="alert">
        <p>The posts could not be loaded.</p>
        <Button variant="ghost" onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }
  if (data.items.length === 0) return <p>No posts yet. The first one is on its way.</p>;

  return (
    <ul className={styles.grid}>
      {data.items.map((post, i) => (
        <li key={post.slug}>
          <Card variant={i === 0 && page === 0 ? "feature" : "plain"} interactive>
            <p className={styles.meta}>
              {post.topic} · {formatDate(post.publishedAt)}
            </p>
            <Title className={styles.title}>
              <Link to={`/blog/${post.slug}`}>{post.title}</Link>
            </Title>
            <p>{post.summary}</p>
          </Card>
        </li>
      ))}
    </ul>
  );
}
