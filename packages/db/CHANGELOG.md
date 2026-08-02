# @jainparichay/db

## 0.2.1

### Patch Changes

- b6d5eea: Add a CommonJS entry alongside the existing ESM one. `require('@jainparichay/db')` now resolves via a `require` condition (`dist/index.cjs` and `dist/index.d.cts`) instead of failing with `ERR_PACKAGE_PATH_NOT_EXPORTED` / `TS1479`. The ESM entry is unchanged; both conditions re-export the same `PrismaPg` type. No API changes.

## 0.2.0

### Minor Changes

- 1df113f: Remove app-specific content so the packages are reusable across apps.

  - `db` no longer ships a Prisma schema, migrations, or a re-export of the
    generated client. It now exposes `createDatabaseClient`, `createPgAdapter`,
    and `requireDatabaseUrl`; the consuming app owns its schema and passes its
    own `PrismaClient`.
  - `ui` no longer hardcodes a colour palette. `Button` keeps layout, focus,
    and disabled behaviour plus dimensional `size` variants; apps supply their
    own colours via `className`.
  - The `types` package is removed — its contents were one app's domain model.
