import { getStockStatus } from "../services/productService.js";

// Shows a small message in the corner for 3 seconds
// type can be "success" or "error"
export function showToast(message, type = "success") {
  let container = document.querySelector(".toast-container");

  if (!container) {
    container = document.createElement("div");
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = "toast " + type;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(function () {
    toast.remove();
  }, 3000);
}

// Returns the coloured stock label for a product
export function getStatusBadge(product) {
  const status = getStockStatus(product);

  if (status === "out") {
    return '<span class="badge badge-danger">Out of stock</span>';
  }
  if (status === "low") {
    return '<span class="badge badge-warning">Low stock</span>';
  }
  return '<span class="badge badge-success">In stock</span>';
}


// Returns the coloured label for an order status
export function getOrderStatusBadge(status) {
  if (status === "completed") {
    return '<span class="badge badge-success">Completed</span>';
  }
  if (status === "cancelled") {
    return '<span class="badge badge-danger">Cancelled</span>';
  }
  return '<span class="badge badge-warning">Pending</span>';
}