import { baseApi } from "../../shared/api/baseApi";
import type { Page } from "../../shared/api/types";

export interface PostSummary {
  slug: string;
  title: string;
  topic: string;
  summary: string;
  publishedAt: string;
}

export interface PostDetail extends PostSummary {
  bodyMarkdown: string;
}

export const { useGetPostsQuery, useGetPostQuery } = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getPosts: build.query<Page<PostSummary>, { page?: number; size?: number }>({
      query: ({ page = 0, size = 9 }) => ({ url: "posts", params: { page, size } }),
      providesTags: ["Post"],
    }),
    getPost: build.query<PostDetail, string>({
      query: (slug) => `posts/${encodeURIComponent(slug)}`,
      providesTags: ["Post"],
    }),
  }),
});
