import test from "node:test";
import assert from "node:assert/strict";
import { analyzeOrders } from "../src/analyzeOrders.js";
import { orders } from "../src/data.js";

/** Write at least these five:

1) One valid fulfilled order calculates correctly.
2) Order collects multiple validation reasons.
3) ?? An invalid first occurrence followed by a valid duplicate still rejects the first and skips the second.
A valid cancelled order contributes no revenue.
The input is not mutated.

*/

test("valid fulfilled order calculates correctly", () => {
  const orders = [
    {
      id: "ORD-1001",
      customer: "Acme Kitchen",
      status: "fulfilled",
      items: [
        { sku: "PAN-1", quantity: 2, unitPrice: 25 },
        { sku: "LID-1", quantity: 1, unitPrice: 10 },
      ],
      discount: 5,
    },
    {
      id: "ORD-1002",
      customer: "Acme Kitchen",
      status: "fulfilled",
      items: [
        { sku: "ZAN-1", quantity: 2, unitPrice: 250 },
        { sku: "OIL-1", quantity: 1, unitPrice: 100 },
      ],
      discount: 100,
    },
  ];

  const result = analyzeOrders(orders);

  assert.equal(result.fulfilledOrder.length, 2);
  assert.equal(result.rejectedOrders.length, 0);
  assert.equal(result.duplicateOrderIds.length, 0);
  assert.deepEqual(result.customerSummaries, {
    "Acme Kitchen": {
      orderCount: 2,
      subtotal: 660,
      discounts: 105,
      total: 555,
    },
  });
});

test("Order collects multiple validation reasons", () => {
  const orders = [
    {
      id: "ORD-1001",
      customer: "Acme Kitchen",
      status: "fulfilled",
      items: [
        { sku: "PAN-1", quantity: "5", unitPrice: 25 },
        { sku: "LID-1", quantity: 1, unitPrice: 10 },
      ],
      discount: 1000,
    },
  ];
  const result = analyzeOrders(orders);
  assert.equal(result.rejectedOrders.length, 1);
  assert.deepEqual(result.rejectedOrders[0].reasons, [
    "Invalid Items",
    "Invalid Discount",
  ]);
});

test("An invalid first occurrence followed by a valid duplicate still rejects the first and skips the second", () => {
  const orders = [
    {
      id: "ORD-1001",
      customer: "Acme Kitchen",
      status: "fulfilled",
      items: [
        { sku: "PAN-1", quantity: "5", unitPrice: 25 },
        { sku: "LID-1", quantity: 1, unitPrice: 10 },
      ],
      discount: 1000,
    },
    {
      id: "ORD-1001",
      customer: "Acme Kitchen",
      status: "fulfilled",
      items: [
        { sku: "PAN-1", quantity: 5, unitPrice: 25 },
        { sku: "LID-1", quantity: 1, unitPrice: 10 },
      ],
      discount: 0,
    },
    {
      id: "ORD-1002",
      customer: "Panda Kitchen",
      status: "fulfilled",
      items: [
        { sku: "PAN-1", quantity: 10, unitPrice: 25 },
        { sku: "LID-1", quantity: 1, unitPrice: 50 },
      ],
      discount: 100,
    },
  ];
  const result = analyzeOrders(orders);
  assert.equal(result.rejectedOrders.length, 1);
  assert.equal(result.duplicateOrderIds.length, 1);
  assert.equal(result.fulfilledOrder.length, 1);
  assert.equal(result.revenue, 200);
  assert.deepEqual(result.rejectedOrders[0].reasons, [
    "Invalid Items",
    "Invalid Discount",
  ]);
  assert.deepEqual(result.duplicateOrderIds, ["ORD-1001"]);
});

test("A valid cancelled order contributes no revenue.", () => {
  const orders = [
    {
      id: "ORD-1001",
      customer: "Acme Kitchen",
      status: "cancelled",
      items: [
        { sku: "PAN-1", quantity: 5, unitPrice: 25 },
        { sku: "LID-1", quantity: 1, unitPrice: 10 },
      ],
      discount: 0,
    },
  ];

  const result = analyzeOrders(orders);
  assert.equal(result.revenue, 0);
});

test("The input is not mutated.", () => {
  const orders = [
    {
      id: "ORD-1001",
      customer: "Acme Kitchen",
      status: "fulfilled",
      items: [
        { sku: "PAN-1", quantity: 5, unitPrice: 25 },
        { sku: "LID-1", quantity: 1, unitPrice: 10 },
      ],
      discount: 0,
    },
  ];

  const original = structuredClone(orders);
  analyzeOrders(orders);
  assert.deepEqual(orders, original);
});
