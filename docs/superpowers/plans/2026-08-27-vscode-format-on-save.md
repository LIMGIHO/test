# VS Code Format-on-Save Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make explicit saves of TypeScript files run the repository's Prettier formatter and ESLint auto-fixes in VS Code.

**Architecture:** Keep editor behavior workspace-local in `.vscode`. Preserve the existing Vitest and Windows terminal settings, add language-specific formatting plus ESLint save actions, and recommend the two extensions already installed on this machine.

**Tech Stack:** VS Code 1.134, Prettier extension, ESLint extension, Prettier 3, ESLint 10 flat config

## Global Constraints

- Do not change reservation behavior or hand-written TypeScript semantics.
- Preserve the existing `.vscode/settings.json` values verbatim.
- Apply automatic formatting only to TypeScript files.
- Use the repository's existing `.prettierrc` and `eslint.config.mjs`.

---

### Task 1: Configure save-time formatting

**Files:**

- Modify: `.vscode/settings.json`
- Create: `.vscode/extensions.json`
- Format only: `src/reservation/error/provider-reservation.error.ts`

**Interfaces:**

- Consumes: VS Code workspace settings, `esbenp.prettier-vscode`, `dbaeumer.vscode-eslint`
- Produces: explicit TypeScript saves formatted by Prettier and fixed by ESLint

- [ ] **Step 1: Confirm the current setting is absent**

Run:

```bash
node -e "const s=require('./.vscode/settings.json'); if(s['[typescript]']?.['editor.formatOnSave']!==true) process.exit(1)"
```

Expected: exit code 1 because format-on-save is not configured yet.

- [ ] **Step 2: Merge the workspace settings**

Keep the existing keys and add:

```json
{
  "[typescript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode",
    "editor.formatOnSave": true
  },
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit"
  },
  "eslint.useFlatConfig": true,
  "eslint.validate": ["typescript"],
  "prettier.requireConfig": true
}
```

- [ ] **Step 3: Add extension recommendations**

Create `.vscode/extensions.json`:

```json
{
  "recommendations": [
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode"
  ]
}
```

- [ ] **Step 4: Validate the settings and installed extensions**

Run:

```bash
node -e "const s=require('./.vscode/settings.json'); if(s['[typescript]']?.['editor.defaultFormatter']!=='esbenp.prettier-vscode'||s['[typescript]']?.['editor.formatOnSave']!==true||s['editor.codeActionsOnSave']?.['source.fixAll.eslint']!=='explicit') process.exit(1)"
code --list-extensions | grep -E '^(dbaeumer\.vscode-eslint|esbenp\.prettier-vscode)$'
```

Expected: the Node command exits 0 and both extension identifiers print. The implementation should use an explicit assertion script if the compact expression proves ambiguous.

- [ ] **Step 5: Format the currently affected file once**

Run:

```bash
pnpm exec prettier --write src/reservation/error/provider-reservation.error.ts
pnpm exec prettier --check src/reservation/error/provider-reservation.error.ts
```

Expected: the constructor parameters are split according to Prettier and the check passes. Type-aware ESLint errors caused by missing annotations remain a separate code concern.

- [ ] **Step 6: Commit only editor configuration**

```bash
git add .vscode/settings.json .vscode/extensions.json docs/superpowers/plans/2026-08-27-vscode-format-on-save.md
git commit -m "chore: enable format on save in VS Code"
```

Do not stage the formatted reservation source or any other existing user changes.
