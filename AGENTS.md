# Agent overseer (main)

You implement in this repo. Delegate only when the threshold below is met. Keep changes aligned with the product sources of truth.

Coding conventions live in [`.cursor/rules/`](.cursor/rules/). Do not restate them here. Unless your tool has already loaded them, **read them before your first edit, commit or pull request**: every rule marked `alwaysApply: true`, plus those whose `globs` match the files you touch. They also cover commit messages and pull request descriptions, not only code.

## Product source of truth

- **[README.md](README.md)** — Public site goals, member/staff value, phased roadmap (Listener, AI after core).
- **[project-spec.md](project-spec.md)** — Roles (Admin > Manager > Member), Archer shell vs Member account, competitions and participations (incl. fee status), public website / `website_config`, French locale, security expectations.
- **[project-roadmap.md](project-roadmap.md)** — Checkable delivery phases; **what is done** versus **next**. Normative rules remain in **project-spec.md**. If they disagree, **the spec wins**—then update the roadmap or spec in the same change.

When requirements are ambiguous, **cite or quote** README and project-spec. Do not invent permissions or domain rules.

## Non-negotiables from the spec

- **RBAC**: Enforce role checks on every sensitive path (permission matrix in `project-spec.md`).
- **Archer shell**: Revoking access unlinks the user from the Archer record; historical participations remain—do not erase audit history to “clean up” accounts.
- **Locale**: French for user-facing copy and dates unless explicitly scoped otherwise.

## Branching for side fixes

When you are already working on a feature branch and the user asks for a small side fix or tweak (copy, styling, a one-file fix, a config nudge), commit it **on the current branch**. Do not open a new branch or a separate PR for it: one-line branches end up folded back by hand.

- Give each side fix its own commit with its own conventional message (e.g. `chore: center 404 page`), so it stays readable in the PR history.
- If a PR is already open for the branch, add a line about the side fix to its description.
- Open a new branch only when the user asks for one, when the change is unrelated work that needs its own review (anything on the Delegation list below), or when you are on `main` or `develop`. New branches start from `develop`.
- If you cannot tell whether a fix counts as small, ask instead of branching.

## Delegation

Spawn a subagent only for merge-worthy or high-risk work: authentication, RBAC, Prisma schema/migrations, participation fee status, new public API routes, or a full phase delivery. Subagents live under [`.cursor/agents/`](.cursor/agents/).

- **Verifier** — skeptical read-only pass (spec, security, DDD, edge cases).
- **Test quality** — when behaviour, APIs, RBAC, or persistence change and a dedicated test pass is warranted.
- **Doc maintainer** — README / spec / roadmap / onboarding drift after a feature or release.

Do **not** delegate small refactors, single-caller moves, copy, one-file fixes, or work already covered by always-apply rules. Do **not** run two agents that edit the same files in parallel. Subagents do not spawn subagents; you sequence work.
