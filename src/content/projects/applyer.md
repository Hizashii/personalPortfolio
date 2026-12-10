---
title: Applyer
slug: applyer
order: 2
summary: A job-search product for Danish applicants. Swipe on roles, and AI fills in a tailored application that you review and approve before anything is sent.
role: Founding engineer · Small product team
stack: []
outcome: 'TODO(content): verified product outcome.'
cover: ../../assets/projects/applyer.webp
frames: [../../assets/projects/process.webp, ../../assets/projects/applications.webp]
live: https://applyer.dk/
problem: Applying for one job means the same CV, a rewritten cover letter and a long form, again and again. Most people stop long before they have applied to enough roles.
approach: Turn it into a loop of liking a role, reviewing a drafted application and sending it. The AI writes each application from the user's profile, and nothing goes out without approval.
results: 'TODO(content): production test evidence and confirmed ownership of the feed changes.'
---
## The use case

Looking for a job is mostly repetition. For every role you open the posting, adjust your CV, write a cover letter in your own tone and fill in a form. Applyer takes that repetition away and leaves the decisions with the applicant.

I work on it as a founding engineer with a small team. It is a live product at [applyer.dk](https://applyer.dk/), built for the Danish job market.

## How it works for the applicant

1. **Create a profile.** Upload a CV. Experience, education and skills are extracted automatically, and preferences tell the product what to look for.
2. **Swipe on roles.** A feed of current jobs from Danish employers, with a match score for each one. Like the ones you want.
3. **Let the AI fill it in.** For each liked role it tailors the CV and writes the application in the applicant's tone.
4. **Approve before it is sent.** The applicant reviews and edits the draft. Applications are only sent after approval.
5. **Track everything.** Every application and its status sits in one place.

The product's own site reports an average of 1 min 42 s per application. TODO(content): confirm this figure before it is quoted anywhere else.

## The engineering problem I picked to show

A job feed has a quiet failure mode: someone changes a filter while a slow search is still running, and the slow response arrives last and overwrites the newer results. The applicant sees jobs that do not match what they asked for.

**Latest intent wins.** Each search carries a request identity. A response is ignored when its identity no longer matches the active search. Cancelling obsolete work saves requests, but the identity check is what protects the interface.

**Bound the collection.** The feed asks for a defined page, not an unbounded result set. That caps response size and rendering work, with the trade-off that the interface needs a clear next-page action.

**Keep failure distinct from empty results.** When a request fails, the filters stay and a retry action appears. An error must never look like there are no jobs.

## Result

The local replay below demonstrates the request-ordering rule using sample data. It does not call production systems or establish production performance.

## What I'd do next

Verify filter changes during loading, late responses, page boundaries, empty responses, and failure recovery against the production implementation.
