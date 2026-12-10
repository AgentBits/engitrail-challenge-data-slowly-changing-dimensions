// Applying changes to the customer dimension (SCD type 2).
import type { DatabaseSync } from "node:sqlite";
import type { CustomerChange } from "./warehouse.ts";

export type RejectedChange = { customer_id: string; effective_date: string; reason: string };

export type ApplyResult = {
  /** First versions of new customers. */
  created: number;
  /** New versions made because a tracked attribute changed. */
  versioned: number;
  /** Changes applied in place: a same-day tracked change, or a name-only change. */
  updated: number;
  /** Changes that changed nothing. */
  unchanged: number;
  /** Changes dated before the customer's current version, in the order they were looked at. */
  rejected: RejectedChange[];
};

/**
 * Applies changes to dim_customer following the README: in effective_date order, all in one
 * transaction, so the dimension never has gaps, overlaps or two current rows.
 */
export function applyChanges(db: DatabaseSync, changes: CustomerChange[]): ApplyResult {
  // Hint: normalise every change first (a bad one throws before anything is written), then sort
  // a copy by effective_date (Array.prototype.sort is stable, so ties keep their order). Close the
  // old version before inserting the new one: the schema allows one current row per customer.
  throw new Error("applyChanges isn't built yet");
}
