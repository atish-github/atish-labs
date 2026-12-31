const CSRF_COOKIE = "XSRF-TOKEN";

function csrfToken() {
  return document.cookie
    .split("; ")
    .find((c) => c.startsWith(`${CSRF_COOKIE}=`))
    ?.slice(CSRF_COOKIE.length + 1);
}

/** For the two calls the browser authenticates with a cookie by itself. */
async function postWithCookie(path: "refresh" | "logout") {
  const base = `${window.location.origin}/api/auth`;
  if (!csrfToken()) await fetch(`${base}/csrf`);
  return fetch(`${base}/${path}`, {
    method: "POST",
    headers: { "X-XSRF-TOKEN": csrfToken() ?? "" },
  });
}

let running: Promise<string | null> | undefined;

/**
 * Exchanges the refresh cookie for a new access token, or null when signed out.
 * Requests that expire together share one exchange, because each cookie works once.
 */
export function refreshSession(): Promise<string | null> {
  running ??= postWithCookie("refresh")
    .then(async (res) => (res.ok ? ((await res.json()) as { accessToken: string }).accessToken : null))
    .catch(() => null)
    .finally(() => {
      running = undefined;
    });
  return running;
}

export async function endSession() {
  const res = await postWithCookie("logout");
  if (!res.ok) throw new Error("Logout failed");
}
