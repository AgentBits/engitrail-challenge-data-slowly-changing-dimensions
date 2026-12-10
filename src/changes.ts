// Checking and comparing one change. Pure functions: no database here.
import type { CustomerChange, DimRow } from "./warehouse.ts";

/**
 * Trims every field and lower-cases the email. Throws `<field> is missing` for an empty field and
 * `effective_date is not a valid date` unless it is a real YYYY-MM-DD date.
 */
export function normaliseChange(change: CustomerChange): CustomerChange {
  throw new Error("normaliseChange isn't built yet");
}

/** True when a tracked attribute (email, city, tier) differs. Both sides are already normalised. */
export function trackedChanged(
  version: Pick<DimRow, "email" | "city" | "tier">,
  change: CustomerChange,
): boolean {
  throw new Error("trackedChanged isn't built yet");
}
