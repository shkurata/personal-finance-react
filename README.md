# Personal Finance App

A React and TypeScript implementation of the Frontend Mentor
Personal Finance App challenge, built for senior React interview preparation.

## Stack

- React, TypeScript and Vite
- ESLint and Prettier
- Vitest and React Testing Library

## Getting started

```bash
npm ci
npm run dev
```

## Commands

| Command                | Purpose                             |
| ---------------------- | ----------------------------------- |
| `npm run dev`          | Start the development server        |
| `npm run build`        | Type-check and build for production |
| `npm run preview`      | Preview the production build        |
| `npm run lint`         | Run ESLint                          |
| `npm run typecheck`    | Check TypeScript types              |
| `npm test`             | Run tests once                      |
| `npm run test:watch`   | Run tests in watch mode             |
| `npm run format`       | Format files with Prettier          |
| `npm run format:check` | Check formatting                    |

## Project structure

- `src/` — application code and component tests
- `src/data/data.json` — supplied sample data
- `src/test/setup.ts` — test setup
- `public/assets/` — fonts, icons and images
- `docs/challenge.md` — challenge requirements

## Scope

Planned pages: Overview, Transactions, Budgets, Pots and Recurring Bills.

The sample data uses August 2024. Recurring bill calculations use
19 August 2024 as the reference date.

Database persistence and authentication are outside the initial scope.

## Credits

Design and starter assets provided by Frontend Mentor.
Premium design files are excluded from this repository.
