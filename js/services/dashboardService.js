import { getProducts, getStockStatus } from "./productService.js";
import { getOrders } from "./orderService.js";

// Calculates every number the dashboard needs from the saved data
export function getDashboardStats() {
  const products = getProducts();
  const orders = getOrders();

  // Cancelled orders don't count as revenue or sales
  const activeOrders = orders.filter(function (order) {
    return order.status !== "cancelled";
  });

  // Total revenue
  let totalRevenue = 0;
  activeOrders.forEach(function (order) {
    totalRevenue += order.total;
  });

  // Products that are low on stock or out of stock
  const lowStockProducts = products.filter(function (product) {
    return getStockStatus(product) !== "ok";
  });

  // Count how many units of each product were sold
  const soldByProduct = {};
  activeOrders.forEach(function (order) {
    order.items.forEach(function (item) {
      if (!soldByProduct[item.productId]) {
        soldByProduct[item.productId] = { name: item.name, sku: item.sku, quantity: 0 };
      }
      soldByProduct[item.productId].quantity += item.quantity;
    });
  });

  // Turn the counts into a list, biggest first, keep the top 5
  const topSelling = Object.values(soldByProduct)
    .sort(function (a, b) {
      return b.quantity - a.quantity;
    })
    .slice(0, 5);

  return {
    totalProducts: products.length,
    totalOrders: orders.length,
    totalRevenue: Number(totalRevenue.toFixed(2)),
    lowStockProducts: lowStockProducts,
    recentOrders: orders.slice(0, 5),
    topSelling: topSelling,
  };
}