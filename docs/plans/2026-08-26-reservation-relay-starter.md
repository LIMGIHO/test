# Reservation Relay Practice Starter Plan

> **Scope:** Prepare a clean practice branch only. Do not implement the reservation domain or its acceptance tests.

**Goal:** Turn the existing NestJS/Vitest project into a runnable starter for the reservation relay mock assignment while keeping the earlier device-automation solution untouched.

**Baseline:** The branch starts from commit `550a220`. The original `main` working tree remains unchanged in its existing directory; this branch is checked out in a linked worktree.

---

## Task 1: Remove the previous assignment domain

**Files:**

- Delete: `mock-server/**`
- Delete: `src/device/**`
- Delete: `src/job/**`
- Delete: `src/common/**`
- Delete: obsolete Jest e2e files under `test/**`

Keep only framework-neutral NestJS, TypeScript, formatting, and Git configuration.

## Task 2: Create a minimal runnable NestJS starter

**Files:**

- Modify: `src/main.ts`
- Modify: `src/app.module.ts`
- Replace: `src/app.controller.spec.ts` with `src/app.module.spec.ts`
- Delete: `src/app.controller.ts`
- Delete: `src/app.service.ts`

The app module must compile without any reservation implementation. The smoke test imports Vitest APIs explicitly so both Vitest and TypeScript work without global test types.

## Task 3: Align dependencies with the mock assignment

**Files:**

- Modify: `package.json`
- Modify: `pnpm-lock.yaml`
- Keep: `tsconfig.json`, `tsconfig.build.json`, `nest-cli.json`

Keep NestJS, TypeScript, Vitest, validation, and `node-json-db`. Replace WebSocket-only packages with Axios/Nest Axios. Add Supertest and Nock for later HTTP acceptance tests. Make the existing ESLint configuration self-contained and runnable.

## Task 4: Add the exercise handoff

**Files:**

- Add: `PROBLEM.md`
- Add: `.env.example`
- Modify: `README.md`
- Add: `data/.gitignore`

Document the complete generic reservation-relay requirements, response shape, state invariants, HTTP behavior, and submission checklist. Do not include architecture decisions, implementation code, or solution tests.

## Task 5: Verify and commit

Run:

```bash
pnpm install
pnpm typecheck
pnpm test
pnpm build
pnpm lint
```

Commit only the clean starter on `practice/reservation-relay` after all commands pass.
