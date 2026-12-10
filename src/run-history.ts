// Try it by hand: npm run history
import { ordersWithCustomer } from "./lookup.ts";
import { applyChanges } from "./scd2.ts";
import { dimension, openWarehouse, sampleChanges } from "./warehouse.ts";

const db = openWarehouse();
console.log(applyChanges(db, sampleChanges()));
console.table(dimension(db));
console.table(ordersWithCustomer(db));
