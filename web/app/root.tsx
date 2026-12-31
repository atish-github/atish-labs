import "./styles/layers.css";
import "./styles/reset.css";
import "./styles/tokens.css";
import "./styles/base.css";
import "@fontsource-variable/jetbrains-mono";

import { useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import {
  isRouteErrorResponse,
  Link,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import type { Route } from "./+types/root";
import { VisitorCount } from "./features/visitors/VisitorCount";
import styles from "./root.module.css";
import { profile } from "./shared/profile";
import { themeScript } from "./shared/theme";
import { SiteHeader } from "./shared/ui/SiteHeader";
import { makeStore } from "./store";

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
];

export function Layout({ children }: { children: ReactNode }) {
  return (
    // themeScript may set data-theme before React starts
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <Meta />
        <Links />
      </head>
      <body>
        <div className={styles.page}>
          <SiteHeader />
          <main className={styles.main}>{children}</main>
          <footer className={styles.footer}>
            <span>{profile.name}</span>
            <VisitorCount />
            <nav aria-label="Footer" className={styles.footerLinks}>
              <a href={profile.linkedIn} rel="me">
                LinkedIn
              </a>
              <Link to="/admin">Admin</Link>
            </nav>
          </footer>
        </div>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  const [store] = useState(makeStore);
  return (
    <Provider store={store}>
      <Outlet />
    </Provider>
  );
}

/** Static HTML shown while a page that is not prerendered loads. */
export function HydrateFallback() {
  return <p>Loading…</p>;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return (
    <>
      <title>{notFound ? "Page not found" : "Something went wrong"}</title>
      <h1>{notFound ? "Page not found" : "Something went wrong"}</h1>
      <p>
        <Link to="/">Go to the home page</Link>
      </p>
    </>
  );
}
