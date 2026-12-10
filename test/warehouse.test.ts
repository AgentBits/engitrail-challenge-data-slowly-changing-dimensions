import { expect, it } from "vitest";
import { dimension, openWarehouse, sampleChanges } from "../src/warehouse";

it("opens an empty dimension next to the nine sample orders", () => {
  const db = openWarehouse();
  expect(dimension(db)).toEqual([]);
  expect(db.prepare("SELECT COUNT(*) AS n FROM fact_orders").get()).toEqual({ n: 9 });
  expect(openWarehouse(false).prepare("SELECT COUNT(*) AS n FROM fact_orders").get()).toEqual({
    n: 0,
  });
});

it("the schema refuses a second current row and an empty or backwards version", () => {
  const db = openWarehouse(false);
  const add = db.prepare(
    "INSERT INTO dim_customer (customer_id, name, email, city, tier, valid_from, valid_to, is_current) VALUES ('C-1', 'A', 'a@example.com', 'X', 'gold', ?, ?, ?)",
  );
  add.run("2026-01-01", "9999-12-31", 1);
  expect(() => add.run("2026-02-01", "9999-12-31", 1)).toThrow();
  expect(() => add.run("2026-03-01", "2026-03-01", 0)).toThrow();
});

it("the sample changes use made-up example.com emails", () => {
  for (const c of sampleChanges()) expect(c.email.toLowerCase()).toMatch(/@example\.com$/);
});
