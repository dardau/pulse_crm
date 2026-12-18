# Pulse CRM

Mini CRM on Angular (signals, standalone components) in an Nx monorepo.
Internship project at Hard Code (Astana IT University).

## Planned features

- Client table with server-side pagination, sorting, filters and search
- Client card with tabs and complex forms (nested groups, `FormArray`, custom and async validators)
- Deals pipeline (Kanban)
- JWT authentication and role-based access
- Unit and e2e tests, CI

## Stack

Angular, TypeScript, RxJS, Signals, Nx, Vitest, Playwright, GitHub Actions.

## Status

Work in progress. The repository starts from the Nx Angular monorepo template
(`shop` app and `api`), which is being reworked into the CRM domain.

## Getting started

```bash
npm install
npx nx serve shop
npx nx run-many -t lint test build
```
