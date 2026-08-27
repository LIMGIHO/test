# VS Code Format-on-Save Design

## Goal

TypeScript files in this repository should be formatted by the workspace Prettier installation and receive ESLint auto-fixes whenever they are explicitly saved in VS Code.

## Existing state

- VS Code is open with `test2` as the workspace root.
- `esbenp.prettier-vscode` and `dbaeumer.vscode-eslint` are installed.
- Prettier and ESLint are declared in `package.json`.
- `.prettierrc` and the ESLint flat configuration already define the project rules.
- `.vscode/settings.json` exists but contains no formatting or ESLint save actions.

## Changes

- Preserve all existing workspace settings.
- Configure Prettier as the TypeScript default formatter and enable format-on-save.
- Run ESLint's safe fix-all action on explicit saves.
- Tell the ESLint extension to use the flat configuration and validate TypeScript.
- Require a project Prettier configuration so unrelated files are not formatted with implicit defaults.
- Recommend the already-required Prettier and ESLint extensions through `.vscode/extensions.json`.

## Save behavior

On an explicit TypeScript save, Prettier first normalizes layout according to `.prettierrc`; ESLint then applies fixable project rules. Non-fixable type-aware lint findings remain visible and must be corrected in code.

## Verification

- Confirm both extension identifiers are installed.
- Validate both `.vscode` files as JSON.
- Run Prettier against the workspace configuration and the affected TypeScript file.
- Run the project lint command after formatting.
