# 0001: Posts load from the API

Date: 2026-12-30

## Context

The first plan built every post into static HTML, so publishing needed a rebuild through GitHub Actions.

## Decision

Post pages load their content from the API when opened. Only pages with fixed content are prerendered.

## Alternatives

Prerendering posts gives search engines and link previews complete HTML, but publishing takes minutes and
the server needs a GitHub token.

## Consequences

A published post is visible at once. Search engines must run JavaScript to read posts, and link previews
on social sites show no post title. If that matters, render post pages on a server.
