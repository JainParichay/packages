# JainParichay Shared Packages

Shared `@jainparichay/*` packages for all JainParichay apps, published to GitHub Packages.

| Package                           | What it is                                         |
| --------------------------------- | -------------------------------------------------- |
| `@jainparichay/db`                | Prisma 7 client + schema + migrations (PostgreSQL) |
| `@jainparichay/types`             | Shared TypeScript contracts                        |
| `@jainparichay/ui`                | Shared React components (CVA + Tailwind)           |
| `@jainparichay/i18n`              | Localization helpers                               |
| `@jainparichay/storage`           | Storage helpers                                    |
| `@jainparichay/ai`                | OpenAI-compatible client wrapper                   |
| `@jainparichay/config-typescript` | Reusable tsconfig presets                          |

## Installing in an app

GitHub Packages requires a token even for public packages. Create a classic PAT with `read:packages`, export it as `NODE_AUTH_TOKEN`, and add to the app's `.npmrc`:

```
@jainparichay:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

If the app sets `minimumReleaseAge`, also add `minimumReleaseAgeExclude: ['@jainparichay/*']` — otherwise new releases are unresolvable until the buffer elapses.

Then: `pnpm add @jainparichay/db @jainparichay/types`

These packages are ESM-only (except `@jainparichay/ui`, which ships both ESM and CommonJS). From a CommonJS app, load them with `await import('@jainparichay/…')`.

## Using @jainparichay/db

The package ships its Prisma schema. `DATABASE_URL` is required — there is no fallback. After install, generate the client:

```
pnpm exec prisma generate --schema node_modules/@jainparichay/db/prisma/schema.prisma
```

Apply migrations at deploy time with `prisma migrate deploy` and the same `--schema` path.

## App-local packages

These packages hold generic, cross-app code only. An app may still keep its own `packages/ui`, `packages/types`, etc. under its own scope (e.g. `@myapp/ui`) that wrap, extend, or re-export the shared ones. Promote code here only once a second app needs it.

## Releasing

1. `pnpm changeset` — describe the change, pick bump levels.
2. Merge the PR; the release workflow opens a "Version Packages" PR.
3. Merge the version PR; packages publish automatically.
