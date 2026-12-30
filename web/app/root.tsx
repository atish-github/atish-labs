import "./styles/layers.css";
import "./styles/reset.css";
import "./styles/tokens.css";
import "./styles/base.css";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";

import { useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import {
  isRouteErrorResponse,
  Link,
  Links,
  Meta,
  NavLink,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import type { Route } from "./+types/root";
import styles from "./root.module.css";
import { makeStore } from "./store";

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
];

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        <div className={styles.page}>
          <header className={styles.bar}>
            <Link to="/" className={styles.brand}>
              Atish Labs
            </Link>
            <nav aria-label="Main" className={styles.nav}>
              <NavLink to="/" end>
                Home
              </NavLink>
              <NavLink to="/about">About</NavLink>
            </nav>
          </header>
          <main className={styles.main}>{children}</main>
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
