// The warehouse: the customer dimension, the orders fact table and the sample data. You don't need
// to change this file. The database lives in memory (node:sqlite), so every test starts fresh.
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

/** valid_to of the current version: the version is open-ended. */
export const OPEN_END = "9999-12-31";

/** One change from the CRM: the customer's details as they are from effective_date on. */
export type CustomerChange = {
  customer_id: string;
  /** YYYY-MM-DD */
  effective_date: string;
  /** Type 1: corrected in place, never versioned. */
  name: string;
  /** Tracked (type 2): a change makes a new version. */
  email: string;
  city: string;
  tier: string;
};

/** One version of a customer. It is true on the dates valid_from <= date < valid_to. */
export type DimRow = {
  customer_sk: number;
  customer_id: string;
  name: string;
  email: string;
  city: string;
  tier: string;
  valid_from: string;
  valid_to: string;
  is_current: 0 | 1;
};

export const SCHEMA = `
CREATE TABLE dim_customer (
  customer_sk INTEGER PRIMARY KEY,
  customer_id TEXT NOT NULL,
  name        TEXT NOT NULL,
  email       TEXT NOT NULL,
  city        TEXT NOT NULL,
  tier        TEXT NOT NULL,
  valid_from  TEXT NOT NULL,
  valid_to    TEXT NOT NULL,
  is_current  INTEGER NOT NULL CHECK (is_current IN (0, 1)),
  CHECK (valid_from < valid_to)
) STRICT;
CREATE UNIQUE INDEX one_current_version ON dim_customer (customer_id) WHERE is_current = 1;
CREATE UNIQUE INDEX one_version_per_start ON dim_customer (customer_id, valid_from);

CREATE TABLE fact_orders (
  order_id     TEXT PRIMARY KEY,
  customer_id  TEXT NOT NULL,
  order_date   TEXT NOT NULL,
  amount_cents INTEGER NOT NULL
) STRICT;
`;

/** The warehouse in memory: an empty dimension, and the sample orders unless seed is false. */
export function openWarehouse(seed = true): DatabaseSync {
  const db = new DatabaseSync(":memory:");
  db.exec(SCHEMA);
  if (seed) db.exec(readFileSync(new URL("../data/orders.sql", import.meta.url), "utf8"));
  return db;
}

/** The sample changes from the CRM (data/customer-changes.json), in the order they arrived. */
export function sampleChanges(): CustomerChange[] {
  const file = new URL("../data/customer-changes.json", import.meta.url);
  return JSON.parse(readFileSync(file, "utf8")) as CustomerChange[];
}

/** Every version, by customer_sk. Handy in tests. */
export function dimension(db: DatabaseSync): DimRow[] {
  return db
    .prepare("SELECT * FROM dim_customer ORDER BY customer_sk")
    .all()
    .map((row) => ({ ...row }) as DimRow);
}
