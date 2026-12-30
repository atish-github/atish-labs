import { baseApi } from "../../shared/api/baseApi";
import type { Page } from "../../shared/api/types";

export interface PostForm {
  title: string;
  slug: string;
  topic: string;
  summary: string;
  bodyMarkdown: string;
}

export interface AdminPost extends PostForm {
  id: number;
  publishedAt: string | null;
}

export interface AdminPostRow {
  id: number;
  slug: string;
  title: string;
  topic: string;
  publishedAt: string | null;
  updatedAt: string;
}

export const {
  useGetAdminPostsQuery,
  useGetAdminPostQuery,
  useCreatePostMutation,
  useUpdatePostMutation,
  useSetPublishedMutation,
  useDeletePostMutation,
} = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getAdminPosts: build.query<Page<AdminPostRow>, number>({
      query: (page) => ({ url: "admin/posts", params: { page } }),
      providesTags: ["Post"],
    }),
    getAdminPost: build.query<AdminPost, string>({
      query: (id) => `admin/posts/${encodeURIComponent(id)}`,
      providesTags: ["Post"],
    }),
    createPost: build.mutation<AdminPost, PostForm>({
      query: (body) => ({ url: "admin/posts", method: "POST", body }),
      invalidatesTags: ["Post"],
    }),
    updatePost: build.mutation<AdminPost, { id: number; form: PostForm }>({
      query: ({ id, form }) => ({ url: `admin/posts/${id}`, method: "PUT", body: form }),
      invalidatesTags: ["Post"],
    }),
    setPublished: build.mutation<AdminPost, { id: number; published: boolean }>({
      query: ({ id, published }) => ({
        url: `admin/posts/${id}/${published ? "publish" : "unpublish"}`,
        method: "POST",
      }),
      invalidatesTags: ["Post"],
    }),
    deletePost: build.mutation<void, number>({
      query: (id) => ({ url: `admin/posts/${id}`, method: "DELETE" }),
      invalidatesTags: ["Post"],
    }),
  }),
});
