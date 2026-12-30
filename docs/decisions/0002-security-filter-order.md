# 0002: Order of the security filters

Date: 2026-12-30

## Context

The API adds three filters to Spring Security's chain. Where each one sits decides what it can protect.

## Decision

1. `CorrelationIdFilter` runs first, so that refused requests can be traced too.
2. `RateLimitFilter` runs after CORS and before any password or token work, so refusing costs little.
3. `JwtAuthFilter` runs after CSRF and before the anonymous user is set.

The filters are created with `new`. A filter that is a bean would also be registered with the server and
run twice. `FilterOrderTests` checks both points.

## Alternatives

Spring's own resource server support would replace `JwtAuthFilter`. The filter is written by hand because
learning how the chain works is a goal of this project; signing and parsing still use Spring Security.

## Consequences

An invalid token leaves a request anonymous, so public pages keep working with an expired token.
Rate limits live in memory: they reset on restart and do not cover several API instances.
