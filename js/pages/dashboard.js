// import { seedIfEmpty } from "../core/seed.js";
// import { showToast } from "../core/ui.js";

// seedIfEmpty();
// showToast("StockFlow loaded");

import { seedIfEmpty } from "../core/seed.js";
import { getProducts } from "../services/productService.js";
import { createOrder, cancelOrder, getOrders } from "../services/orderService.js";

seedIfEmpty();

const mouse = getProducts()[0]; // Wireless Mouse
console.log("Stock before:", mouse.stock);

const order = createOrder("Test Customer", [{ productId: mouse.id, quantity: 2 }]);
console.log("After order:", getProducts()[0].stock);

cancelOrder(order.id);
console.log("After cancel:", getProducts()[0].stock);

try {
  cancelOrder(order.id);
} catch (error) {
  console.log("Second cancel blocked:", error.message);
}
console.log("After 2nd cancel attempt:", getProducts()[0].stock);

try {
  createOrder("Test Customer", [{ productId: mouse.id, quantity: 9999 }]);
} catch (error) {
  console.log("Big order blocked:", error.message);
}
console.log("Orders saved:", getOrders().length);