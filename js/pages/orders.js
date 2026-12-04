import { seedIfEmpty } from "../core/seed.js";
import { escapeHtml, formatPrice, formatDate } from "../core/utils.js";
import { showToast, getOrderStatusBadge } from "../core/ui.js";
import { getProducts, getProductById } from "../services/productService.js";
import { getOrders, getOrderById, createOrder, cancelOrder, updateOrderStatus } from "../services/orderService.js";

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
const detailsModal = document.getElementById("detailsModal");
const detailsBody = document.getElementById("detailsBody");
const closeDetailsBtn = document.getElementById("closeDetailsBtn");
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
      // Only pending orders can be cancelled from the table
      let cancelButton = "";
      if (order.status === "pending") {
        cancelButton = `<button class="btn btn-sm btn-danger" data-action="cancel" data-id="${order.id}">Cancel</button>`;
      }

      return `
        <tr>
          <td>${order.orderNumber}</td>
          <td>${escapeHtml(order.customerName)}</td>
          <td>${order.items.length} item(s)</td>
          <td>${formatPrice(order.total)}</td>
          <td>${getOrderStatusBadge(order.status)}</td>
          <td>${formatDate(order.createdAt)}</td>
          <td>
            <button class="btn btn-sm" data-action="view" data-id="${order.id}">View</button>
            ${cancelButton}
          </td>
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
   if (getProductOptions() === "") {
    showToast("No products are in stock, so an order can't be created", "error");
    return;
  }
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

// ---------- Order details ----------

function openDetails(id) {
  const order = getOrderById(id);

  const itemRows = order.items
    .map(function (item) {
      return `
        <tr>
          <td>${escapeHtml(item.name)}</td>
          <td>${escapeHtml(item.sku)}</td>
          <td>${formatPrice(item.price)}</td>
          <td>${item.quantity}</td>
          <td>${formatPrice(item.price * item.quantity)}</td>
        </tr>`;
    })
    .join("");

      // Status controls (hidden for cancelled orders because they can't change)
  let statusControls = "<p>This order is cancelled and can no longer be changed.</p>";
  if (order.status !== "cancelled") {
    statusControls = `
      <div class="status-box">
        <select id="newStatus">
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <button type="button" class="btn btn-sm" data-action="update-status" data-id="${order.id}">Update Status</button>
      </div>
      <p class="error-text" id="statusError"></p>`;
  }


  detailsBody.innerHTML = `
    <p><strong>Order:</strong> ${order.orderNumber}</p>
    <p><strong>Customer:</strong> ${escapeHtml(order.customerName)}</p>
    <p><strong>Status:</strong> ${getOrderStatusBadge(order.status)}</p>
    <p><strong>Created:</strong> ${formatDate(order.createdAt)}</p>
    <p><strong>Last updated:</strong> ${formatDate(order.updatedAt)}</p>
    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>Product</th><th>SKU</th><th>Price</th><th>Qty</th><th>Subtotal</th></tr>
        </thead>
        <tbody>${itemRows}</tbody>
      </table>
    </div>
       <p class="order-total">Total: ${formatPrice(order.total)}</p>
    ${statusControls}`;

      // Select the order's current status in the dropdown
  const statusSelect = document.getElementById("newStatus");
  if (statusSelect) {
    statusSelect.value = order.status;
  }
  detailsModal.hidden = false;
}

function closeDetails() {
  detailsModal.hidden = true;
}

// ---------- Cancel and status update ----------

function handleCancel(id){
   const order = getOrderById(id)
   const confirmed = confirm(`Cancel order ${order.orderNumber}? The stock will be restored.`)

  if (!confirmed) {
    return;
  }

  try {
    cancelOrder(id);
  } catch (error) {
    showToast(error.message, "error");
    return;
  }

  showToast("Order cancelled");
  renderOrders();


}

function handleStatusUpdate(id) {
  const statusError = document.getElementById("statusError");
  const newStatus = document.getElementById("newStatus").value;

  if (newStatus === "cancelled") {
    const order = getOrderById(id);
    const confirmed = confirm(`Cancel order ${order.orderNumber}? The stock will be restored.`);
    if (!confirmed) {
      return;
    }
  }

  try {
    updateOrderStatus(id, newStatus);
  } catch (error) {
    statusError.textContent = error.message; // popup stays open
    return;
  }

  showToast("Order status updated");
  renderOrders();
  openDetails(id); // reload the popup with the new status
}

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
closeDetailsBtn.addEventListener("click", closeDetails);

ordersTable.addEventListener("click", function (event) {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }

  if (button.dataset.action === "view") {
    openDetails(button.dataset.id);
  } else if (button.dataset.action === "cancel") {
    handleCancel(button.dataset.id);
  }
});

// The Update Status button is inside the details popup
detailsBody.addEventListener("click", function (event) {
  const button = event.target.closest("button");
  if (button && button.dataset.action === "update-status") {
    handleStatusUpdate(button.dataset.id);
  }
});

// ---------- Start ----------
renderOrders();