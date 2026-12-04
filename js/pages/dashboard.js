import { seedIfEmpty } from "../core/seed.js";
import { escapeHtml, formatPrice, formatDate } from "../core/utils.js";
import { getOrderStatusBadge, getStatusBadge } from "../core/ui.js";
import { getDashboardStats } from "../services/dashboardService.js";

seedIfEmpty();

// The four number cards
function renderStats(stats) {
  document.getElementById("totalProducts").textContent = stats.totalProducts;
  document.getElementById("totalOrders").textContent = stats.totalOrders;
  document.getElementById("totalRevenue").textContent = formatPrice(stats.totalRevenue);
  document.getElementById("lowStockCount").textContent = stats.lowStockProducts.length;
}

function renderRecentOrders(orders) {
  const tableBody = document.getElementById("recentOrdersTable");
  const emptyMessage = document.getElementById("recentOrdersEmpty");

  if (orders.length === 0) {
    tableBody.innerHTML = "";
    emptyMessage.hidden = false;
    return;
  }

  emptyMessage.hidden = true;
  tableBody.innerHTML = orders
    .map(function (order) {
      return `
        <tr>
          <td>${order.orderNumber}</td>
          <td>${escapeHtml(order.customerName)}</td>
          <td>${formatPrice(order.total)}</td>
          <td>${getOrderStatusBadge(order.status)}</td>
          <td>${formatDate(order.createdAt)}</td>
        </tr>`;
    })
    .join("");
}

function renderLowStock(products) {
  const tableBody = document.getElementById("lowStockTable");
  const emptyMessage = document.getElementById("lowStockEmpty");

  if (products.length === 0) {
    tableBody.innerHTML = "";
    emptyMessage.hidden = false;
    return;
  }

  emptyMessage.hidden = true;
  tableBody.innerHTML = products
    .map(function (product) {
      return `
        <tr>
          <td>${escapeHtml(product.name)}</td>
          <td>${product.stock}</td>
          <td>${product.lowStockThreshold}</td>
          <td>${getStatusBadge(product)}</td>
        </tr>`;
    })
    .join("");
}

function renderTopSelling(items) {
  const tableBody = document.getElementById("topSellingTable");
  const emptyMessage = document.getElementById("topSellingEmpty");

  if (items.length === 0) {
    tableBody.innerHTML = "";
    emptyMessage.hidden = false;
    return;
  }

  emptyMessage.hidden = true;
  tableBody.innerHTML = items
    .map(function (item) {
      return `
        <tr>
          <td>${escapeHtml(item.name)}</td>
          <td>${escapeHtml(item.sku)}</td>
          <td>${item.quantity}</td>
        </tr>`;
    })
    .join("");
}

// ---------- Start ----------
const stats = getDashboardStats();
renderStats(stats);
renderRecentOrders(stats.recentOrders);
renderLowStock(stats.lowStockProducts);
renderTopSelling(stats.topSelling);