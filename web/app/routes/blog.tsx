import { useSearchParams } from "react-router";
import { useGetPostsQuery } from "../features/blog/blogApi";
import { PostList } from "../features/blog/PostList";
import { Pager } from "../shared/ui/Pager";
import type { Route } from "./+types/blog";
import styles from "../styles/page.module.css";

export const meta: Route.MetaFunction = () => [
  { title: "Blog | Atish Labs" },
  { name: "description", content: "Notes on design decisions and things I am learning." },
];

export default function Blog() {
  const [params] = useSearchParams();
  const page = Math.max(0, (Number.parseInt(params.get("page") ?? "1", 10) || 1) - 1);
  const { data } = useGetPostsQuery({ page });

  return (
    <>
      <h1 className={styles.title}>Blog</h1>
      <PostList page={page} titleAs="h2" />
      <Pager page={page} totalPages={data?.totalPages ?? 0} />
    </>
  );
}
