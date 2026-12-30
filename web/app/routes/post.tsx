import { Link } from "react-router";
import { useGetPostQuery } from "../features/blog/blogApi";
import { formatDate } from "../shared/formatDate";
import { Button } from "../shared/ui/Button";
import { Markdown } from "../shared/ui/Markdown";
import type { Route } from "./+types/post";
import styles from "../styles/page.module.css";

export default function Post({ params }: Route.ComponentProps) {
  const { data: post, error, isLoading, refetch } = useGetPostQuery(params.slug);

  if (isLoading) return <p role="status">Loading the post…</p>;

  if (!post) {
    const missing = error && "status" in error && error.status === 404;
    return (
      <>
        <title>{missing ? "Post not found | Atish Labs" : "Blog | Atish Labs"}</title>
        <h1 className={styles.title}>{missing ? "Post not found" : "Something went wrong"}</h1>
        {missing ? (
          <p>It may have been moved or unpublished.</p>
        ) : (
          <Button onClick={() => refetch()}>Try again</Button>
        )}
        <p>
          <Link to="/blog">All posts</Link>
        </p>
      </>
    );
  }

  return (
    <article className={styles.stack}>
      <title>{`${post.title} | Atish Labs`}</title>
      <meta name="description" content={post.summary} />
      <p className={styles.muted}>
        {post.topic} · <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
      </p>
      <h1 className={styles.title}>{post.title}</h1>
      <Markdown>{post.bodyMarkdown}</Markdown>
      <p>
        <Link to="/blog">All posts</Link>
      </p>
    </article>
  );
}
