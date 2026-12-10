---
title: SPECTRE
slug: spectre
order: 1
summary: Cloud permissions chain together in ways nobody reads end to end. SPECTRE maps how someone could reach sensitive data, then tests whether a fix closes the path without breaking access.
role: Solo engineer · Security tooling
stack: [Python, FastAPI, React, TypeScript, SQLite]
outcome: 'Deterministic engine: no LLM takes part in any decision.'
repo: https://github.com/Hizashii/SPECTURE
problem: In AWS, no single permission looks dangerous. A developer can assume a deploy role, which can read a secret, which opens the customer database. The risk is the chain, and reading policies one by one hides it.
approach: A deterministic engine applies a documented subset of AWS IAM rules, traces every path to the exact policy line behind it, and re-runs the analysis on a copy of the environment after each proposed fix.
results: 'Ships with three synthetic scenarios: a four-step critical path, a one-step critical path, and one environment that is correctly found safe.'
---
## The use case

A security team asks one question: can anyone reach our customer data, and how? In a cloud account the answer is spread across dozens of policies, roles and secrets. Each one looks reasonable on its own.

SPECTRE answers the question for a synthetic company, so it can be shown safely. It loads an AWS-like environment, applies the permission rules, and draws every route from a person or service to the data that must stay protected.

## What it finds

In the Northstar Financial scenario, a developer can reach the customer database in four steps:

1. The developer may assume the CI deployer role.
2. The deployer may assume a runtime role.
3. The runtime role may read a secret.
4. That secret holds the credential for the customer database.

SPECTRE rates the path critical. Every step links to the exact policy statement or trust entry that allows it, so nobody has to take the tool's word for it.

## Testing a fix, not just finding the problem

The second half of the tool is a remediation lab. You change a permission on a copy of the environment, and the engine compares before and after: which paths are gone, which remain, whether anything new appeared, and whether access that has to keep working still does.

Two fixes show why this matters:

- Remove the statement that lets the deployer assume the runtime role. Both findings disappear and legitimate access is intact.
- Remove the statement that lets the developer assume the deployer. The path also disappears, but the verdict is **breaks legitimate access**.

Removing a path is not a fix if it breaks what must keep working.

## Why the engine is deterministic

The same environment always gives the same answer, and no LLM takes part in any decision. That is what makes the output defensible: each decision is allow, deny, not allowed or unsupported, with evidence attached.

Things the engine does not model are rejected loudly instead of being treated as allowed. Search limits are reported, never hidden. A third scenario, Helios Platform, shows the other side: nothing is reachable, and the graph shows why, with one route blocked because a role does not trust the caller and another blocked by an explicit deny.

## Boundaries

SPECTRE works on synthetic scenarios only. It does not scan or change real infrastructure, it covers a small documented subset of IAM, and a reported path is reachable under the modeled rules, not proof that it can be exploited. It is a portfolio-grade MVP meant to run locally.

## Built with

Python 3.12, FastAPI, Pydantic and SQLite on the back end. React 19, TypeScript and React Flow for the attack graph. Strict typing and tests on both sides, with Playwright end-to-end tests and CI on GitHub Actions.
