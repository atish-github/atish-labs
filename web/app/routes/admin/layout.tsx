import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, NavLink, Outlet } from "react-router";
import { signedIn, signedOut } from "../../features/auth/authSlice";
import { endSession, refreshSession } from "../../features/auth/session";
import { useGetUnreadCountQuery } from "../../features/feedback/feedbackApi";
import { baseApi } from "../../shared/api/baseApi";
import { Button } from "../../shared/ui/Button";
import type { RootState } from "../../store";
import type { Route } from "./+types/layout";
import page from "../../styles/page.module.css";
import form from "../../styles/form.module.css";
import styles from "./layout.module.css";

export const meta: Route.MetaFunction = () => [
  { title: "Admin | Atish Labs" },
  { name: "robots", content: "noindex" },
];

/** Decides what to show; the API decides what is allowed. */
export default function AdminLayout() {
  const status = useSelector((s: RootState) => s.auth.status);
  const dispatch = useDispatch();

  useEffect(() => {
    if (status !== "unknown") return;
    void refreshSession().then((token) => dispatch(token ? signedIn(token) : signedOut()));
  }, [status, dispatch]);

  if (status === "unknown") return <p role="status">Loading…</p>;
  if (status === "signedOut") return <Navigate to="/admin/login" replace />;
  return (
    <>
      <AdminNav />
      <Outlet />
    </>
  );
}

function AdminNav() {
  const dispatch = useDispatch();
  const [failed, setFailed] = useState(false);
  const { data } = useGetUnreadCountQuery(undefined, {
    pollingInterval: 60_000,
    skipPollingIfUnfocused: true,
  });

  async function logout() {
    try {
      await endSession();
      dispatch(signedOut());
      dispatch(baseApi.util.resetApiState());
    } catch {
      setFailed(true); // the cookie still works, so do not pretend otherwise
    }
  }

  return (
    <div className={page.stack}>
      <div className={page.between}>
        <nav aria-label="Admin" className={styles.tabs}>
          <NavLink to="/admin" end>
            Posts
          </NavLink>
          <NavLink to="/admin/feedback">
            Inbox
            {data && data.count > 0 && (
              <span className={styles.count} aria-label={`${data.count} unread`}>
                {data.count}
              </span>
            )}
          </NavLink>
        </nav>
        <Button variant="ghost" onClick={logout}>
          Log out
        </Button>
      </div>
      {failed && (
        <p role="alert" className={form.error}>
          Logging out failed. Please try again.
        </p>
      )}
    </div>
  );
}
