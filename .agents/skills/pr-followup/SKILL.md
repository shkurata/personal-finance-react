---
name: pr-followup
description: Triage pull request review feedback, agree on a scoped response plan, and carry out approved follow-up changes.
---

# PR follow-up

## Inspect and plan

- Read applicable repository guidance, the current diff (including staged and unstaged changes), `review-comments.md`, and `PR_STATUS.md`. Identify the PR's base and inspect the branch diff when available; do not assume the working-tree diff is the whole review. If an input or base cannot be found or established, report the gap and ask for what is needed before relying on it.
- Review the relevant issue and challenge documentation as required by repository guidance. Preserve existing work and distinguish reviewer requests from optional improvements.
- Account for each reviewer request. Group feedback by theme, assess its risk, and state whether a code change is required, including requests that need clarification or warrant disagreement.
- Propose the smallest safe response plan, identifying the reviewed surfaces and intended files, validation, and any unresolved questions. **Wait for the user's approval before editing.** Do not treat silence as approval; honor any narrower scope or modifications the user approves.

## Execute and hand off

- Make only approved changes. Keep application edits within the reviewed surfaces; if a necessary change falls outside the approved scope, explain why and obtain approval before making it. Preserve unrelated changes.
- Run the repository's relevant validation commands. For code changes, follow the repository guidance to run `format:check`, `lint`, `typecheck`, `test`, and `build`; report failures or commands that could not be run without claiming success.
- Return a handoff covering every reviewer request and how it was addressed, deferred, or left unresolved; files changed; checks run and their observed results; risks; external actions not taken; and remaining questions. Do not post replies, resolve review threads, push, or perform other external actions unless explicitly authorized.
