import { seedIfEmpty } from "../core/seed.js";
import { escapeHtml, formatPrice, formatDate } from "../core/utils.js";
import { getOrderStatusBadge } from "../core/ui.js";
import { getOrders } from "../services/orderService.js";

seedIfEmpty();

// ---------- Page elements ----------
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const ordersTable = document.getElementById("ordersTable");
const ordersEmpty = document.getElementById("ordersEmpty");

// ---------- Showing the table ----------

// Applies the search text and the status filter
function getVisibleOrders() {
  let orders = getOrders();

  const search = searchInput.value.trim().toLowerCase();
  if (search !== "") {
    orders = orders.filter(function (order) {
      return (
        order.orderNumber.toLowerCase().includes(search) ||
        order.customerName.toLowerCase().includes(search)
      );
    });
  }

  if (statusFilter.value !== "") {
    orders = orders.filter(function (order) {
      return order.status === statusFilter.value;
    });
  }

  return orders;
}

function renderOrders() {
  const orders = getVisibleOrders();

  if (orders.length === 0) {
    ordersTable.innerHTML = "";
    ordersEmpty.hidden = false;
    return;
  }

  ordersEmpty.hidden = true;

  ordersTable.innerHTML = orders
    .map(function (order) {
      return `
        <tr>
          <td>${order.orderNumber}</td>
          <td>${escapeHtml(order.customerName)}</td>
          <td>${order.items.length} item(s)</td>
          <td>${formatPrice(order.total)}</td>
          <td>${getOrderStatusBadge(order.status)}</td>
          <td>${formatDate(order.createdAt)}</td>
        </tr>`;
    })
    .join("");
}

// ---------- Events ----------
searchInput.addEventListener("input", renderOrders);
statusFilter.addEventListener("change", renderOrders);

// ---------- Start ----------
renderOrders();