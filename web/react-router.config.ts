import type { Config } from "@react-router/dev/config";

export default {
  // No Node server in production: Caddy serves the prerendered HTML.
  ssr: false,
  prerender: ["/", "/about"],
} satisfies Config;
