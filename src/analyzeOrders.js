export function analyzeOrders(orders) {
  const fulfilledOrder = [];
  const rejectedOrders = [];
  const duplicateOrderIds = [];
  const customerSummaries = {};
  const seenIds = new Set([]);
  let revenue = 0;
  orders.forEach((order) => {
    const currentId = order.id;

    if (seenIds.has(currentId)) {
      // if seen already, and not yet in duplicateOrderIds then add to duplicateOrderIds
      if (
        typeof currentId === "string" &&
        !duplicateOrderIds.includes(currentId)
      ) {
        duplicateOrderIds.push(currentId);
      }
      return;
    }
    // first time seen
    if (typeof currentId === "string") {
      seenIds.add(currentId);
    }
    // A valid order has an empty reasons array, and fulfilled status
    const orderFailures = isValidOrder(order);
    if (orderFailures.length === 0 && order.status === "fulfilled") {
      const subtotal = getOrderSubtotal(order.items);
      // add to valid order
      fulfilledOrder.push({
        ...order,
        subtotal,
        total: subtotal - order.discount,
      });
      // add to revenue
      revenue += subtotal - order.discount;
      // add to customer summaries
      if (!customerSummaries[order.customer]) {
        customerSummaries[order.customer] = {
          orderCount: 1,
          subtotal: roundMoney(subtotal),
          discounts: roundMoney(order.discount),
          total: roundMoney(subtotal - order.discount),
        };
      } else {
        customerSummaries[order.customer].orderCount += 1;
        customerSummaries[order.customer].subtotal =
          customerSummaries[order.customer].subtotal + subtotal;
        customerSummaries[order.customer].discounts =
          customerSummaries[order.customer].discounts + order.discount;
        customerSummaries[order.customer].total =
          customerSummaries[order.customer].total +
          roundMoney(subtotal - order.discount);
      }
      return;
    }
    if (orderFailures.length > 0) {
      rejectedOrders.push({ id: order.id, reasons: orderFailures });
    }
  });
  /**
   * Returns: {
  fulfilledOrders: [],
  rejectedOrders: [],
  duplicateOrderIds: [],
  customerSummaries: {},
  revenue: 0
}
   */
  return {
    fulfilledOrder,
    rejectedOrders,
    duplicateOrderIds,
    customerSummaries,
    revenue,
  };
}

/**
 * isValidOrder checks:
 * An order is valid only when:

-id is a non-empty string after trimming
-customer is a non-empty string after trimming
-status is exactly "fulfilled" or "cancelled"
-items is a non-empty array
    every item has:
        - non-empty string sku
        - finite numeric quantity greater than zero
        - finite numeric unitPrice greater than or equal to zero
        - discount is a finite number greater than or equal to zero
        - discount cannot exceed the item subtotal
 */
function isValidOrder(order) {
  const orderStatus = { fulfilled: "fulfilled", cancelled: "cancelled" }; // Act like an enum
  const { id, customer, status, items, discount } = order;
  const reasons = []; // if there is no reason, then the order is valid
  if (typeof id !== "string" || id.trim().length === 0) {
    reasons.push("Invalid ID");
  }
  if (typeof customer !== "string" || customer.trim().length === 0) {
    reasons.push("Invalid Customer");
  }
  if (typeof status !== "string" || !orderStatus[status]) {
    reasons.push("Invalid Order Status");
  }

  if (!isValidItems(items)) {
    reasons.push("Invalid Items");
  }
  if (discount > getOrderSubtotal(order.items)) {
    reasons.push("Invalid Discount");
  }
  return reasons;
}

function isValidItems(items) {
  if (!Array.isArray(items) || items.length === 0) return false;

  return items.every(
    (item) =>
      item !== null &&
      typeof item === "object" &&
      typeof item.sku === "string" &&
      item.sku.trim().length > 0 &&
      isFinitePositiveNumberGreaterThanZero(item.quantity) &&
      isFinitePositiveNumber(item.unitPrice),
  );
}

function getOrderSubtotal(items) {
  return items.reduce((subtotal, item) => {
    return subtotal + item.quantity * item.unitPrice;
  }, 0);
}
function isFinitePositiveNumber(num) {
  return typeof num === "number" && Number.isFinite(num) && num >= 0;
}
function isFinitePositiveNumberGreaterThanZero(num) {
  return typeof num === "number" && Number.isFinite(num) && num > 0;
}

function roundMoney(value) {
  return Number(value.toFixed(2));
}
