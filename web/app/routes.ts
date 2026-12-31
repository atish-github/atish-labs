import { index, route, type RouteConfig } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("about", "routes/about.tsx"),
  route("blog", "routes/blog.tsx"),
  route("blog/:slug", "routes/post.tsx"),
  route("labs", "routes/labs.tsx"),
  route("contact", "routes/contact.tsx"),
  route("admin/login", "routes/admin/login.tsx"),
  route("admin", "routes/admin/layout.tsx", [
    index("routes/admin/posts.tsx"),
    route("posts/new", "routes/admin/new-post.tsx"),
    route("posts/:id", "routes/admin/edit-post.tsx"),
    route("feedback", "routes/admin/feedback.tsx"),
  ]),
] satisfies RouteConfig;
