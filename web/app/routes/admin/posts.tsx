import { Link, useSearchParams } from "react-router";
import { useGetAdminPostsQuery } from "../../features/admin-posts/adminPostsApi";
import { formatDate } from "../../shared/formatDate";
import { Button, ButtonLink } from "../../shared/ui/Button";
import { Pager } from "../../shared/ui/Pager";
import page from "../../styles/page.module.css";
import styles from "./posts.module.css";

export default function AdminPosts() {
  const [params] = useSearchParams();
  const current = Math.max(0, (Number.parseInt(params.get("page") ?? "1", 10) || 1) - 1);
  const { data, isLoading, refetch } = useGetAdminPostsQuery(current);

  return (
    <>
      <div className={page.between}>
        <h1>Posts</h1>
        <ButtonLink to="/admin/posts/new">New post</ButtonLink>
      </div>
      {isLoading ? (
        <p role="status">Loading posts…</p>
      ) : !data ? (
        <div className={page.stack} role="alert">
          <p>The posts could not be loaded.</p>
          <Button onClick={() => refetch()}>Try again</Button>
        </div>
      ) : data.items.length === 0 ? (
        <p>No posts yet. Write your first one.</p>
      ) : (
        <div className={styles.container}>
          {/* explicit roles: the phone layout changes display, which would drop them */}
          <table className={styles.table} role="table">
            <thead role="rowgroup">
              <tr role="row">
                <th role="columnheader">Title</th>
                <th role="columnheader">Topic</th>
                <th role="columnheader">Status</th>
                <th role="columnheader">Updated</th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {data.items.map((post) => (
                <tr key={post.id} role="row">
                  <td role="cell" data-label="Title">
                    <Link to={`/admin/posts/${post.id}`}>{post.title}</Link>
                  </td>
                  <td role="cell" data-label="Topic">
                    {post.topic}
                  </td>
                  <td role="cell" data-label="Status">
                    {post.publishedAt ? `Live since ${formatDate(post.publishedAt)}` : "Draft"}
                  </td>
                  <td role="cell" data-label="Updated">
                    {formatDate(post.updatedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager page={current} totalPages={data?.totalPages ?? 0} />
    </>
  );
}
