import { useGetAdminPostQuery } from "../../features/admin-posts/adminPostsApi";
import { PostEditor } from "../../features/admin-posts/PostEditor";
import { formatDate } from "../../shared/formatDate";
import type { Route } from "./+types/edit-post";
import page from "../../styles/page.module.css";

export default function EditPost({ params }: Route.ComponentProps) {
  // Always start from the stored text, never from an older cached copy
  const { data: post, isLoading, isError } = useGetAdminPostQuery(params.id, {
    refetchOnMountOrArgChange: true,
  });

  if (isLoading) return <p role="status">Loading the post…</p>;
  if (isError || !post) return <p role="alert">This post could not be loaded.</p>;

  return (
    <>
      <div className={page.stack}>
        <h1>Edit post</h1>
        <p className={page.muted}>
          {post.publishedAt ? `Live since ${formatDate(post.publishedAt)}` : "Draft"}
        </p>
      </div>
      <PostEditor key={post.id} post={post} />
    </>
  );
}
