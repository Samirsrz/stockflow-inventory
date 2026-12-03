import { seedIfEmpty } from "../core/seed.js";
import { escapeHtml, formatDate } from "../core/utils.js";
import { showToast, getStatusBadge } from "../core/ui.js";
import { getProducts, getProductById, getStockStatus } from "../services/productService.js";
import { getAdjustments, adjustStocks, updateThreshold } from "../services/inventoryService.js";

seedIfEmpty();

const statusFilter = document.getElementById("statusFilter")
const inventoryTable = document.getElementById("inventoryTable");
const inventoryEmpty = document.getElementById("inventoryEmpty");
const historyTable = document.getElementById("historyTable");
const historyEmpty = document.getElementById("historyEmpty");

const modal = document.getElementById("modal");
const adjustForm = document.getElementById("adjustForm");
const adjustInfo = document.getElementById("adjustInfo");
const adjustProductId = document.getElementById("adjustProductId");
const directionSelect = document.getElementById("direction");
const quantityInput = document.getElementById("quantity");
const reasonInput = document.getElementById("reason");
const adjustError = document.getElementById("adjustError");
const cancelBtn = document.getElementById("cancelBtn");


const typeLabels = {
  increase: "Stock increased",
  decrease: "Stock decreased",
  order: "Order placed",
  "order-cancel": "Order cancelled",
};



function renderInventory() {
  let products = getProducts();

  if (statusFilter.value !== "") {
    products = products.filter(function (product) {
      return getStockStatus(product) === statusFilter.value;
    });
  }

  if (products.length === 0) {
    inventoryTable.innerHTML = "";
    inventoryEmpty.hidden = false;
    return;
  }

  inventoryEmpty.hidden = true;

  inventoryTable.innerHTML = products
    .map(function (product) {
      return `
        <tr>
          <td>${escapeHtml(product.name)}</td>
          <td>${escapeHtml(product.sku)}</td>
          <td>${product.stock}</td>
          <td>
            <div class="threshold-box">
              <input type="number" class="threshold-input" id="threshold-${product.id}" value="${product.lowStockThreshold}" min="0">
              <button class="btn btn-sm btn-light" data-action="threshold" data-id="${product.id}">Save</button>
            </div>
          </td>
          <td>${getStatusBadge(product)}</td>
          <td>
            <button class="btn btn-sm" data-action="adjust" data-id="${product.id}">Adjust Stock</button>
          </td>
        </tr>`;
    })
    .join("");
}


function renderHistory() {
  const adjustments = getAdjustments();

  if (adjustments.length === 0) {
    historyTable.innerHTML = "";
    historyEmpty.hidden = false;
    return;
  }

  historyEmpty.hidden = true;

  historyTable.innerHTML = adjustments
    .map(function (item) {
      let sign = "";
      let colorClass = "negative";
      if (item.quantity > 0) {
        sign = "+";
        colorClass = "positive";
      }

      return `
        <tr>
          <td>${formatDate(item.createdAt)}</td>
          <td>${escapeHtml(item.productName)}</td>
          <td>${typeLabels[item.type]}</td>
          <td class="${colorClass}">${sign}${item.quantity}</td>
          <td>${item.previousStock} → ${item.newStock}</td>
          <td>${escapeHtml(item.reason)}</td>
        </tr>`;
    })
    .join("");
}

function renderAll() {
  renderInventory();
  renderHistory();
}

// ---------- Adjust stock popup ----------

function openAdjustForm(id) {
  const product = getProductById(id);

  adjustForm.reset();
  adjustProductId.value = id;
  adjustError.textContent = "";
  adjustInfo.textContent = `${product.name} (current stock: ${product.stock})`;
  modal.hidden = false;
}

function closeAdjustForm() {
  modal.hidden = true;
}

adjustForm.addEventListener("submit", function (event) {
  event.preventDefault();

  try {
    adjustStocks(
      adjustProductId.value,
      directionSelect.value,
      Number(quantityInput.value),
      reasonInput.value
    );
  } catch (error) {
    adjustError.textContent = error.message; // popup stays open
    return;
  }

  showToast("Stock updated");
  closeAdjustForm();
  renderAll();
});

// ---------- Threshold ----------

function saveThreshold(id) {
  const input = document.getElementById("threshold-" + id);

  try {
    updateThreshold(id, Number(input.value));
  } catch (error) {
    showToast(error.message, "error");
    return;
  }

  showToast("Threshold updated");
  renderAll();
}

// ---------- Events ----------

// One listener for all buttons inside the inventory table
inventoryTable.addEventListener("click", function (event) {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }

  if (button.dataset.action === "adjust") {
    openAdjustForm(button.dataset.id);
  } else if (button.dataset.action === "threshold") {
    saveThreshold(button.dataset.id);
  }
});

cancelBtn.addEventListener("click", closeAdjustForm);
statusFilter.addEventListener("change", renderInventory);

// ---------- Start ----------
renderAll();