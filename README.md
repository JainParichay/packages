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

GitHub Packages requires a token even for public packages. The app's committed `.npmrc` should carry the registry mapping only:

```
@jainparichay:registry=https://npm.pkg.github.com
```

Do not put the token in that file. It's committed to the repo, and pnpm deliberately refuses to expand environment variables in credentials that come from a project-level `.npmrc` — putting `//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}` there will fail with a 401, not read the variable. Supply the token from a trusted source instead:

- **Local development**, once per machine: `pnpm config set "//npm.pkg.github.com/:_authToken" "<your PAT>"` (a classic PAT with `read:packages`). This writes to pnpm's user-level config store, which pnpm does trust to expand.
- **GitHub Actions**: use `actions/setup-node@v7` with `registry-url: https://npm.pkg.github.com`, and set `NODE_AUTH_TOKEN` from a secret on the install step — this is the mechanism this repo's own `release.yml` already uses successfully.
- **Docker or a deploy server**: write the user-level file at build/deploy time from a secret, e.g. `echo "//npm.pkg.github.com/:_authToken=$NODE_AUTH_TOKEN" > ~/.npmrc`, never committed and never baked into an image layer.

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

> **How releasing actually works here.** `changesets/action` publishes whenever there are **no** pending changesets — it treats the versions currently in `package.json` as ready to ship. Always land your changeset in the same push as your code, and let the generated Version Packages PR perform the version bump.
>
> Because of that, the `version` field in every `package.json` is owned by the changesets bot. Never edit a version by hand on `main`: the next push to `main` would publish it immediately, with no review step and no way to take it back. A published version can only be superseded, never corrected.
