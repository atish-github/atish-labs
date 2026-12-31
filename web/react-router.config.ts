import type { Config } from "@react-router/dev/config";

export default {
  // No Node server in production: Caddy serves the static files. Fixed content
  // is prerendered; posts are loaded from the API when a page is opened.
  ssr: false,
  prerender: ["/", "/about", "/blog", "/labs", "/contact"],
} satisfies Config;
