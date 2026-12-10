import { expect, it } from "vitest";
import { ordersWithCustomer } from "../../../src/lookup";
import { applyChanges } from "../../../src/scd2";
import { dimension, openWarehouse, sampleChanges } from "../../../src/warehouse";

it("applies the sample changes as created, versioned, updated and unchanged", () => {
  const db = openWarehouse();
  expect(applyChanges(db, sampleChanges())).toEqual({
    created: 4,
    versioned: 3,
    updated: 1,
    unchanged: 1,
    rejected: [],
  });
});

it("keeps Ana's history as three versions with no gaps and one current row", () => {
  const db = openWarehouse();
  applyChanges(db, sampleChanges());
  const ana = dimension(db).filter((v) => v.customer_id === "C-001");
  expect(ana.map((v) => [v.city, v.tier, v.valid_from, v.valid_to, v.is_current])).toEqual([
    ["Leeds", "standard", "2026-01-01", "2026-02-10", 0],
    ["Manchester", "standard", "2026-02-10", "2026-03-05", 0],
    ["Manchester", "gold", "2026-03-05", "9999-12-31", 1],
  ]);
});

it("joins each order to the version true on its date", () => {
  const db = openWarehouse();
  applyChanges(db, sampleChanges());
  const cities = ordersWithCustomer(db).map((o) => [o.order_id, o.city]);
  expect(cities).toEqual([
    ["O-6", null],
    ["O-1", "Leeds"],
    ["O-4", "York"],
    ["O-5", "York"],
    ["O-3", "Leeds"],
    ["O-2", "Manchester"],
    ["O-9", null],
    ["O-8", "Manchester"],
    ["O-7", "Hull"],
  ]);
});
