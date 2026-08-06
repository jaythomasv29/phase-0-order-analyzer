export const orders = [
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
    customer: "Harbor Cafe",
    status: "cancelled",
    items: [{ sku: "CUP-1", quantity: 20, unitPrice: 1.5 }],
    discount: 0,
  },
  {
    id: "ORD-1003",
    customer: "Acme Kitchen",
    status: "fulfilled",
    items: [{ sku: "KNIFE-1", quantity: 3, unitPrice: 12 }],
    discount: 4,
  },
  {
    id: "ORD-1002",
    customer: "Different Customer",
    status: "fulfilled",
    items: [{ sku: "PLATE-1", quantity: 50, unitPrice: 3 }],
    discount: 0,
  },
  {
    id: "ORD-1004",
    customer: "",
    status: "pending",
    items: [{ sku: "NAPKIN-1", quantity: -2, unitPrice: 4 }],
    discount: -3,
  },
  {
    id: "ORD-1005",
    customer: "Metro Diner",
    status: "fulfilled",
    items: [{ sku: "TRAY-1", quantity: 1, unitPrice: 20 }],
    discount: 25,
  },
];
