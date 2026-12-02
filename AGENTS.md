# AGENTS.md

## Project context

Personal Finance App is a React, TypeScript and Vite application based on the Frontend Mentor design. Read the relevant GitHub issue and `docs/challenge.md` before implementing a feature. Inspect existing code and package.json rather than assuming implementation details.

## Task workflow

- For planning requests, inspect relevant files, identify dependencies and propose a scoped implementation plan without editing.
- For implementation requests, inspect the current code, identify assumptions and dependencies, plan the work, implement the requested scope and verify the result.
- Treat the issue's goal, acceptance criteria, constraints and dependencies as the task specification. Report conflicting or missing requirements; ask before making consequential product or architecture decisions.
- Preserve existing conventions and unrelated changes. Prefer the smallest maintainable solution. Do not introduce new dependencies, broad refactors or unrelated features without justification and approval.
- For review requests, review without editing; prioritize bugs, regressions, accessibility and data consistency, with file locations and impact.
- Summarize changed files, behavior, checks actually executed and any remaining risks. Do not commit, push or open pull requests unless requested.

## Implementation conventions

- Use React function components, composition, strict TypeScript and explicit domain boundaries. Avoid `any` unless justified.
- Follow existing folder structure, CSS Modules, naming and design tokens. Keep business logic separate from rendering.
- Keep financial calculations precise; follow the existing money representation. Derive values rather than duplicating them in state.
- Keep Dexie/IndexedDB behind the data layer. Preserve existing records during schema migrations. Follow issue requirements for atomic writes and pending changes; do not assume a backend or synchronization service.
- Preserve keyboard accessibility, visible focus, semantic markup and responsive behavior.
- Do not invent design measurements or assets. Keep premium Figma files outside Git.

## Sample data

- Initial sample data: `src/data/data.json`.
- Assets: `public/assets/`.
- Use August 2024 as the sample month and 19 August 2024 as the recurring-bill reference date, not the current date.

## Verification

- Use Vitest and React Testing Library; use describe + it with explicit imports from vitest.
- Test observable behavior and meaningful edge cases, including relevant failure paths.
- Run relevant repository checks: `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.
- Report actual results and checks that could not be run. Review the diff against acceptance criteria before handoff.
