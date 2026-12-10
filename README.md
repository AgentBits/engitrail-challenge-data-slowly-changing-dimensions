# EngiTrail data challenge: Keep customer history (SCD type 2)

A practice challenge from the [EngiTrail](https://engitrail.com) data track. Level: **Intermediate**.
Interview type: **coding**.

## The problem

An online shop's warehouse keeps one row per customer and overwrites it whenever the CRM sends a
change. When Ana moved from Leeds to Manchester, all her past orders moved with her: last quarter's
"revenue by city" report now says Leeds sold less than it did, and the gold-tier promotion looks like
it worked on customers who weren't gold yet. Finance wants each order reported with the customer as
they were **on the order date**.

Turn the customer table into a **slowly changing dimension, type 2**: a change to a tracked
attribute closes the current version and opens a new one, so history is kept. The warehouse is an
SQLite database (`src/warehouse.ts`) with `dim_customer` (the versions) and `fact_orders`.

| File             | What you build                                                                                |
| ---------------- | --------------------------------------------------------------------------------------------- |
| `src/changes.ts` | `normaliseChange(change)` and `trackedChanged(version, change)`: pure functions, no database. |
| `src/scd2.ts`    | `applyChanges(db, changes)`: apply CRM changes to `dim_customer`, returning the counts.       |
| `src/lookup.ts`  | `versionAt(db, customerId, date)` and `ordersWithCustomer(db)`: history as it was on a date.  |

`npm run history` applies the sample changes and prints the dimension and the joined orders.

### Versions and the boundary rule

Dates are `YYYY-MM-DD`. A version is true on the **half-open** range `[valid_from, valid_to)`:
from `valid_from` **included** up to `valid_to` **excluded**. When a change takes effect on day D,
the old version's `valid_to` becomes D and the new version's `valid_from` is D, so an order placed on
D belongs to the **new** version and an order on the day before belongs to the old one. The current
version has `valid_to = '9999-12-31'` (`OPEN_END`) and `is_current = 1`; every other version has
`is_current = 0`. For each customer the versions are back to back: no gaps, no overlaps, exactly one
current row, and `valid_from` always before `valid_to`.

### Attributes

| Attribute               | Kind    | On a change                                                                   |
| ----------------------- | ------- | ----------------------------------------------------------------------------- |
| `email`, `city`, `tier` | tracked | a new version (type 2)                                                        |
| `name`                  | type 1  | corrected in place on **every** version of that customer, never a new version |

### normaliseChange

Trims every field and lower-cases `email`. A field that is empty after trimming throws
`<field> is missing` (for example `city is missing`). An `effective_date` that isn't a real
`YYYY-MM-DD` date throws `effective_date is not a valid date`. Compare values only after
normalising: `" Bath "` is `"Bath"` and `"Ana@Example.com"` is `"ana@example.com"`.

### applyChanges

1. Normalise every change first. If any change throws, nothing is written.
2. Apply the changes in `effective_date` order; changes with the same date keep their input order.
3. All in **one transaction**: on any error, roll back and throw.
4. For each change, look at the customer's current version:

| Situation                                                    | What happens                                                                            | Counted as  |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------------- | ----------- |
| No version yet                                               | insert the first version: `valid_from` = the effective date, open-ended, current        | `created`   |
| Effective date **before** the current version's `valid_from` | nothing changes                                                                         | `rejected`  |
| A tracked attribute differs, later date                      | close the current version (`valid_to` = the date, `is_current = 0`), insert the new one | `versioned` |
| A tracked attribute differs, **same date** as `valid_from`   | overwrite the current version's tracked attributes in place (no zero-length version)    | `updated`   |
| Only the name differs                                        | rewrite the name on every version of the customer                                       | `updated`   |
| Nothing differs                                              | nothing changes: no new version                                                         | `unchanged` |

A name change that comes with a tracked change is applied too (on every version, the new one
included) and the change counts once, as `versioned` or `updated`. A rejected change is reported as
`{ customer_id, effective_date, reason: "older than the current version" }` and its name isn't
applied. `applyChanges` returns `{ created, versioned, updated, unchanged, rejected }`, with
`rejected` in the order the changes were looked at.

### Lookups

- `versionAt(db, customerId, date)`: the version with `valid_from <= date < valid_to`, or `null`.
- `ordersWithCustomer(db)`: every order, once, with the version true on its `order_date`. Columns:
  `order_id`, `order_date`, `customer_id`, `amount_cents`, `customer_sk`, `city`, `tier`. An order
  with no version on that date (before the customer's first version, or an unknown customer) still
  appears, with `null` for the last three. Ordered by `order_date`, then `order_id`.

## Constraints

- Work in `src/changes.ts`, `src/scd2.ts` and `src/lookup.ts`. Don't change `src/warehouse.ts`, the
  schema or the exported names and types.
- Use plain TypeScript and Node's built-in `node:sqlite`: no extra packages.
- No real clock: every date comes from the changes and the orders.
- Don't write answers in for particular values: EngiTrail checks the rules with other customers.

## Done means

- A tracked change closes the current version and opens a new one on the same date: no gaps, no
  overlaps, one current row per customer.
- No new version when nothing tracked changed (after normalising); name changes are corrected in
  place on every version.
- Same-day changes overwrite in place, changes older than the current version are rejected, and a
  bad change writes nothing.
- Orders are joined to the version true on their date, using the half-open `[valid_from, valid_to)`
  rule, each order exactly once.
- The starter tests and the template's own tests pass, and `npm run typecheck` is clean.

## Getting started

New to this? You need [Node.js](https://nodejs.org) 22.18 or newer. Then:

```sh
npm ci
npm test            # the starter tests fail until you build the dimension
npm run typecheck
npm run history     # apply the sample changes and print the tables
```

1. On GitHub, click **Use this template** to make your own copy of this repository.
2. In EngiTrail, open the challenge and connect your copy.
3. Plan your approach on the challenge's Plan board, then build it on the branch EngiTrail
   creates and open a pull request.

When you submit, EngiTrail runs these tests plus extra checks of the same rules on the commit you
submit. Their code isn't shown, so build to the rules above rather than to the tests.
