import { KEYS, exists, save } from "./storage.js";
import { generateId } from "./utils.js";

const sampleProducts = [
  { name: "Wireless Mouse", sku: "ELE-001", category: "Electronics", price: 24.99, stock: 45, lowStockThreshold: 10 },
  { name: "Mechanical Keyboard", sku: "ELE-002", category: "Electronics", price: 79.5, stock: 8, lowStockThreshold: 10 },
  { name: "USB-C Hub", sku: "ELE-003", category: "Electronics", price: 39, stock: 0, lowStockThreshold: 5 },
  { name: "Notebook A5", sku: "STA-001", category: "Stationery", price: 3.5, stock: 120, lowStockThreshold: 30 },
  { name: "Gel Pen Pack", sku: "STA-002", category: "Stationery", price: 6.25, stock: 14, lowStockThreshold: 20 },
  { name: "Desk Lamp", sku: "HOM-001", category: "Home", price: 29.9, stock: 22, lowStockThreshold: 8 },
  { name: "Water Bottle", sku: "HOM-002", category: "Home", price: 12, stock: 60, lowStockThreshold: 15 },
  { name: "Laptop Stand", sku: "ACC-001", category: "Accessories", price: 34.99, stock: 5, lowStockThreshold: 6 },
];

// Runs only the first time, when no products exist in LocalStorage yet
export function seedIfEmpty() {
  if (exists(KEYS.PRODUCTS)) {
    return;
  }

  const now = new Date().toISOString();

  const products = sampleProducts.map(function (item) {
    return {
      id: generateId("prod"),
      name: item.name,
      sku: item.sku,
      category: item.category,
      price: item.price,
      stock: item.stock,
      lowStockThreshold: item.lowStockThreshold,
      createdAt: now,
      updatedAt: now,
    };
  });

  save(KEYS.PRODUCTS, products);
  save(KEYS.ORDERS, []);
  save(KEYS.ADJUSTMENTS, []);
  save(KEYS.ACTIVITIES, []);
}