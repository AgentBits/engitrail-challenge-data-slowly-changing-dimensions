// Reading history: the version true on a date, and orders joined to it.
import type { DatabaseSync } from "node:sqlite";
import type { DimRow } from "./warehouse.ts";

export type OrderWithCustomer = {
  order_id: string;
  order_date: string;
  customer_id: string;
  amount_cents: number;
  /** The version true on order_date, or null when there is none. */
  customer_sk: number | null;
  city: string | null;
  tier: string | null;
};

/** The customer's version true on `date` (valid_from <= date < valid_to), or null. */
export function versionAt(db: DatabaseSync, customerId: string, date: string): DimRow | null {
  throw new Error("versionAt isn't built yet");
}

/** Every order with the customer version true on its order_date, by order_date then order_id. */
export function ordersWithCustomer(db: DatabaseSync): OrderWithCustomer[] {
  // Hint: one SELECT with a LEFT JOIN whose ON clause checks the customer and the date range.
  throw new Error("ordersWithCustomer isn't built yet");
}
