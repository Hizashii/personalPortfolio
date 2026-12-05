---
title: Applyer
slug: applyer
order: 2
summary: AI-assisted job applications. Find roles, tailor documents, and track every application.
role: Founding engineer · Small product team
stack: []
outcome: 'TODO(content): verified product outcome.'
cover: /assets/applyer/applyer-jobs.webp
frames: [/assets/applyer/applyer-process.webp, /assets/applyer/applyer-applications.webp]
live: https://applyer.dk/
problem: A slow search can return after filters change and overwrite newer results.
approach: Bound each page and only let the latest search update the feed.
results: 'TODO(content): production test evidence and confirmed ownership of the feed changes.'
---
## Problem

Applyer brings role discovery, tailored documents, and application tracking into one product. I work on it as a founding engineer with a small team.

The job feed illustrates an important engineering problem: someone can change filters while a slow search is still running. Responses can arrive out of order.

## Approach

**Latest intent wins.** Associate each search with a request identity. Ignore a response when its identity no longer matches the active search. Cancelling obsolete work can reduce wasted requests, but the identity check still protects the interface.

**Bound the collection.** Request a defined page rather than an unbounded result set. This bounds response size and rendering work, with the trade-off that the interface must offer a clear next-page action.

**Keep failure distinct from empty results.** Preserve the filters and give a retry action when a request fails. An error must not look like there are no jobs.

## Result

The local replay below demonstrates the request-ordering rule using sample data. It does not call production systems or establish production performance.

TODO(content): confirmed stack, exact contribution to this flow, production verification output, and product outcome.

## What I'd do next

Verify filter changes during loading, late responses, page boundaries, empty responses, and failure recovery against the production implementation.
