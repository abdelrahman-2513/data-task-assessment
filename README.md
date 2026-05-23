# MongoDB Brands Data Cleanup

TypeScript + Mongoose mini ETL that imports intentionally broken brand documents, normalizes them **in-place** (same `_id`, same `brands` collection), validates against the schema, seeds 10 new brands, and exports the final collection.

## Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [MongoDB](https://www.mongodb.com/try/download/community) running locally
- Copy `.env.example` to `.env` (or use the defaults)

```powershell
copy .env.example .env
```

Default connection: `mongodb://127.0.0.1:27017/brands-db`

## Project structure

```
data-task/
├── brands.json              # broken source data (10 docs)
├── src/models/brands-schema.ts  # canonical schema definition
├── exported-brands.json     # generated export (~20 docs)
├── seed-cases.xlsx          # seed scenario documentation
├── src/
│   ├── config/db.ts
│   ├── models/Brand.ts
│   ├── utils/transformBrand.ts
│   └── scripts/
│       ├── import.ts
│       ├── transform.ts
│       ├── seed.ts
│       └── export.ts
└── package.json
```

## Run the pipeline

Execute in order (or use the all-in-one script):

```powershell
npm run import
npm run transform
npm run seed
npm run export
```

Or:

```powershell
npm run run:all
```

**Note:** Re-running `import` clears the collection. Re-running `seed` adds another 10 documents. For a clean 20-document export, run the full pipeline once from a fresh import.

## In-place transformation (critical)

Existing documents from `brands.json` are **not** re-inserted. The transform script:

1. Reads raw documents via `Brand.collection.find()` (preserves legacy field names)
2. Maps and coerces values to the target schema
3. Validates with `await new Brand(data).validate()`
4. Updates with `Brand.collection.updateOne({ _id }, { $set, $unset })` (native driver so `$unset` removes legacy fields not in the Mongoose schema)

This keeps the same MongoDB `_id` and collection (`brands`).

## Legacy field mappings

| Target field        | Legacy aliases / sources |
| ------------------- | ------------------------ |
| `brandName`         | `brandName`, `brand.name` (nested object), `name`, `brandname` |
| `yearFounded`       | `yearFounded`, `yearCreated`, `yearsFounded`, `foundedYear` |
| `headquarters`      | `headquarters`, `hqAddress` |
| `numberOfLocations` | `numberOfLocations`, `locations` |

Removed after transform (`$unset`): `yearCreated`, `yearsFounded`, `hqAddress`, `brand`, and other legacy keys.

### Repair rules

- **brandName:** First non-empty string from aliases (trimmed); nested `brand.name` when top-level name is missing; fallback `"Unknown Brand"`
- **yearFounded:** Try aliases in order; skip `null`; parse integer; if invalid use schema **min (1600)**; clamp above current year
- **headquarters:** `headquarters` or `hqAddress` (trimmed); fallback `"Unknown Headquarters"`
- **numberOfLocations:** Parse integer; if invalid or below schema `min` (1), use **1**
- Legacy keys are removed with `$unset` after `$set`

## Seed cases

`npm run seed` inserts 10 new valid brands and writes `seed-cases.xlsx` documenting each scenario (startup, min year, max locations, edge years, etc.).

## Export

`npm run export` writes `exported-brands.json` containing:

- 10 transformed original documents (same `_id`s as `brands.json`)
- 10 newly seeded documents

## MongoDB tools (optional)

```powershell
mongoimport --db brands-db --collection brands --file brands.json --jsonArray --drop
mongoexport --db brands-db --collection brands --out exported-brands.json --jsonArray
```

The npm scripts above work without MongoDB Database Tools on Windows.

## GitHub

```powershell
git init
git add .
git commit -m "Add brands data cleanup ETL with in-place MongoDB transforms"
git remote add origin <your-repo-url>
git push -u origin main
```

Do not commit `.env` or `node_modules/`.
