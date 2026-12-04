import { seedIfEmpty } from "../core/seed.js";
import { escapeHtml, formatPrice, formatDate } from "../core/utils.js";
import { showToast, getOrderStatusBadge } from "../core/ui.js";
import { getProducts, getProductById } from "../services/productService.js";
import { getOrders, createOrder } from "../services/orderService.js";

seedIfEmpty();

// ---------- Page elements ----------
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const ordersTable = document.getElementById("ordersTable");
const ordersEmpty = document.getElementById("ordersEmpty");
const createBtn = document.getElementById("createBtn");
const orderModal = document.getElementById("orderModal");
const orderForm = document.getElementById("orderForm");
const customerNameInput = document.getElementById("customerName");
const orderItems = document.getElementById("orderItems");
const addItemBtn = document.getElementById("addItemBtn");
const orderTotal = document.getElementById("orderTotal");
const orderError = document.getElementById("orderError");
const cancelOrderBtn = document.getElementById("cancelOrderBtn");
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

// ---------- Create order form ----------

// Builds the dropdown options. Only products that have stock are listed.
function getProductOptions() {
  return getProducts()
    .filter(function (product) {
      return product.stock > 0;
    })
    .map(function (product) {
      return `<option value="${product.id}">${escapeHtml(product.name)} (stock: ${product.stock}) - ${formatPrice(product.price)}</option>`;
    })
    .join("");
}

// Adds one "product + quantity" row to the form
function addItemRow() {
  const row = document.createElement("div");
  row.className = "order-row";
  row.innerHTML = `
    <select class="item-product">${getProductOptions()}</select>
    <input type="number" class="item-quantity" value="1" min="1">
    <button type="button" class="btn btn-sm btn-danger" data-action="remove">X</button>`;

  orderItems.appendChild(row);
  updateTotal();
}

// Reads every row and returns [{ productId, quantity }, ...]
function readItems() {
  const items = [];

  orderItems.querySelectorAll(".order-row").forEach(function (row) {
    items.push({
      productId: row.querySelector(".item-product").value,
      quantity: Number(row.querySelector(".item-quantity").value),
    });
  });

  return items;
}

// Shows a preview of the total (the real total is calculated in createOrder)
function updateTotal() {
  let total = 0;

  readItems().forEach(function (item) {
    const product = getProductById(item.productId);
    if (product && item.quantity > 0) {
      total += product.price * item.quantity;
    }
  });

  orderTotal.textContent = formatPrice(total);
}

function openOrderForm() {
  orderForm.reset();
  orderItems.innerHTML = "";
  orderError.textContent = "";
  addItemRow(); // start with one empty row
  orderModal.hidden = false;
}

function closeOrderForm() {
  orderModal.hidden = true;
}

orderForm.addEventListener("submit", function (event) {
  event.preventDefault();

  try {
    createOrder(customerNameInput.value, readItems());
  } catch (error) {
    orderError.textContent = error.message; // popup stays open
    return;
  }

  showToast("Order created");
  closeOrderForm();
  renderOrders();
});



// ---------- Events ----------
searchInput.addEventListener("input", renderOrders);
statusFilter.addEventListener("change", renderOrders);
createBtn.addEventListener("click", openOrderForm);
addItemBtn.addEventListener("click", addItemRow);
cancelOrderBtn.addEventListener("click", closeOrderForm);
orderItems.addEventListener("input", updateTotal);

// The X button removes a row
orderItems.addEventListener("click", function (event) {
  const button = event.target.closest("button");
  if (button && button.dataset.action === "remove") {
    button.closest(".order-row").remove();
    updateTotal();
  }
});

// ---------- Start ----------
renderOrders();