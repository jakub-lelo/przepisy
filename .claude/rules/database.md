---
paths:
  - "**/migrations/**"
  - "src/db/**"
---

- Name every constraint and index explicitly, for example `fk_order_customer` or `uq_product_sku`.
- Give foreign keys an index. PostgreSQL doesn't create one on its own.
- Ship a breaking schema change in two releases: first add and backfill, then remove once no running version reads the old column.
- Show the generated SQL and wait for a yes before you run a migration.
