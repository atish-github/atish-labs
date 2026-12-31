# 0004: Visitor counts

Date: 2026-12-31

## Context

The footer shows how many unique visitors the site has had, in total and today.

## Decision

- A visitor is one IP address, or one /64 network for IPv6. Browsers never reveal a MAC address to a site.
- Only an HMAC-SHA256 hash of the address is stored, keyed with `JWT_SECRET`, plus the last day it was seen.
- A day starts at midnight UTC.

## Alternatives

A cookie would separate people who share a connection, but it is stored on the visitor's device and
may need consent. An analytics service would send visitor data to someone else.

## Consequences

The numbers are estimates. People sharing one connection count once, and one person on home and mobile
internet counts twice. Bots that run JavaScript are counted too. Changing `JWT_SECRET` makes returning
visitors count as new.
