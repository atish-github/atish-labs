# 0003: Login tokens

Date: 2026-12-30

## Context

The admin needs to stay logged in, without leaving a long-lived token where a script could read it.

## Decision

- A 15-minute access token is kept in memory only.
- A 14-day refresh token is kept in an `HttpOnly`, `Secure`, `SameSite=Strict` cookie, limited to `/api/auth`.
- Each refresh token works once. Using an old one again ends the whole session, because someone copied it.
- Two tabs may use the same token within 10 seconds; that is not treated as theft.

## Alternatives

A server session is simpler and can be revoked at once. Tokens were chosen to learn the JWT flow.

## Consequences

A stolen access token works until it expires. CSRF protection is needed only for refresh and logout,
the two calls the browser authenticates with a cookie by itself.
