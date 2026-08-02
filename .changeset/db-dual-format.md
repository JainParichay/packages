---
'@jainparichay/db': patch
---

Add a CommonJS entry alongside the existing ESM one. `require('@jainparichay/db')` now resolves via a `require` condition (`dist/index.cjs` and `dist/index.d.cts`) instead of failing with `ERR_PACKAGE_PATH_NOT_EXPORTED` / `TS1479`. The ESM entry is unchanged; both conditions re-export the same `PrismaPg` type. No API changes.
