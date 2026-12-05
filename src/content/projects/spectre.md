---
title: SPECTRE
slug: spectre
order: 1
summary: Shows paths to sensitive data in AWS IAM, then checks that a proposed fix closes the path without breaking required access.
role: Solo engineer · Security tooling
stack: [Python, CLI, Docker]
outcome: 'Deterministic engine: no LLM takes part in any decision.'
problem: Sensitive data can be reachable through combinations of AWS IAM permissions.
approach: Model the access path deterministically and check proposed permission changes against required access.
results: 'TODO(content): verified test evidence and outcome.'
---
## Problem

An AWS IAM setup can allow a path to sensitive data that is difficult to see by reading individual policies.

## Approach

SPECTRE shows how someone could reach that data, then checks a proposed fix. The constraint is two-sided: close the unwanted path and preserve access that has to keep working.

The engine is deterministic. No LLM takes part in any decision.

## Result

TODO(content): publishable example, test output, supported policy boundaries, and measured outcome.

## What I'd do next

TODO(content): the next engineering decision, based on the current implementation.
