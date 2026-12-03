import { seedIfEmpty } from "../core/seed.js";
import { escapeHtml, formatPrice } from "../core/utils.js";
import { showToast, getStatusBadge } from "../core/ui.js";
import {
  categories,
  getProducts,
  getProductById,
  getStockStatus,
  validateProduct,
  addProduct,
  updateProduct,
  deleteProduct,
} from "../services/productService.js";

seedIfEmpty();

// ---------- Page elements ----------
const tableBody = document.getElementById("productTable");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const sortSelect = document.getElementById("sortSelect");
const addBtn = document.getElementById("addBtn");

const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modalTitle");
const form = document.getElementById("productForm");
const cancelBtn = document.getElementById("cancelBtn");
const productIdInput = document.getElementById("productId");
const stockHint = document.getElementById("stockHint");

// The form inputs, grouped so we can loop over them
const fields = {
  name: document.getElementById("name"),
  sku: document.getElementById("sku"),
  category: document.getElementById("category"),
  price: document.getElementById("price"),
  stock: document.getElementById("stock"),
  lowStockThreshold: document.getElementById("lowStockThreshold"),
};

// ---------- Setup ----------

// Adds every category as an option in the filter and in the form
function fillCategories() {
  categories.forEach(function (category) {
    const option = `<option value="${category}">${category}</option>`;
    categoryFilter.innerHTML += option;
    fields.category.innerHTML += option;
  });
}

// ---------- Showing the table ----------

// Applies search, category filter and sorting, then returns the products to show
function getVisibleProducts() {
  let products = getProducts();

  const search = searchInput.value.trim().toLowerCase();
  if (search !== "") {
    products = products.filter(function (product) {
      return (
        product.name.toLowerCase().includes(search) ||
        product.sku.toLowerCase().includes(search)
      );
    });
  }

  if (categoryFilter.value !== "") {
    products = products.filter(function (product) {
      return product.category === categoryFilter.value;
    });
  }

  const sort = sortSelect.value;
  if (sort === "price-asc") {
    products.sort(function (a, b) { return a.price - b.price; });
  } else if (sort === "price-desc") {
    products.sort(function (a, b) { return b.price - a.price; });
  } else if (sort === "stock-asc") {
    products.sort(function (a, b) { return a.stock - b.stock; });
  } else if (sort === "stock-desc") {
    products.sort(function (a, b) { return b.stock - a.stock; });
  }

  return products;
}

// Returns the coloured label for a product's stock level
function getStatusBadge(product) {
  const status = getStockStatus(product);

  if (status === "out") {
    return '<span class="badge badge-danger">Out of stock</span>';
  }
  if (status === "low") {
    return '<span class="badge badge-warning">Low stock</span>';
  }
  return '<span class="badge badge-success">In stock</span>';
}

function renderTable() {
  const products = getVisibleProducts();

  if (products.length === 0) {
    tableBody.innerHTML = "";
    emptyState.hidden = false;
    return;
  }

  emptyState.hidden = true;

  tableBody.innerHTML = products
    .map(function (product) {
      return `
        <tr>
          <td>${escapeHtml(product.name)}</td>
          <td>${escapeHtml(product.sku)}</td>
          <td>${escapeHtml(product.category)}</td>
          <td>${formatPrice(product.price)}</td>
          <td>${product.stock}</td>
          <td>${getStatusBadge(product)}</td>
          <td>
            <button class="btn btn-sm" data-action="edit" data-id="${product.id}">Edit</button>
            <button class="btn btn-sm btn-danger" data-action="delete" data-id="${product.id}">Delete</button>
          </td>
        </tr>`;
    })
    .join("");
}

// ---------- The add / edit form ----------

// Shows an error message under each field. Pass {} to clear all errors.
function showErrors(errors) {
  Object.keys(fields).forEach(function (name) {
    document.getElementById(name + "Error").textContent = errors[name] || "";
  });
}

// Opens the popup. If an id is given we edit that product, otherwise we add a new one.
function openForm(id) {
  form.reset();
  showErrors({});

  if (id) {
    const product = getProductById(id);
    modalTitle.textContent = "Edit Product";
    productIdInput.value = product.id;
    fields.name.value = product.name;
    fields.sku.value = product.sku;
    fields.category.value = product.category;
    fields.price.value = product.price;
    fields.stock.value = product.stock;
    fields.lowStockThreshold.value = product.lowStockThreshold;
    fields.stock.disabled = true; // stock is changed on the Inventory page
    stockHint.hidden = false;
  } else {
    modalTitle.textContent = "Add Product";
    productIdInput.value = "";
    fields.stock.disabled = false;
    stockHint.hidden = true;
  }

  modal.hidden = false;
}

function closeForm() {
  modal.hidden = true;
}

// ---------- Saving and deleting ----------

form.addEventListener("submit", function (event) {
  event.preventDefault(); // stop the page from reloading

  const id = productIdInput.value;

  const data = {
    name: fields.name.value,
    sku: fields.sku.value,
    category: fields.category.value,
    price: Number(fields.price.value),
    stock: Number(fields.stock.value),
    lowStockThreshold: Number(fields.lowStockThreshold.value),
  };

  const errors = validateProduct(data, id);
  showErrors(errors);

  if (Object.keys(errors).length > 0) {
    return; // there are errors, so don't save
  }

  if (id) {
    updateProduct(id, data);
    showToast("Product updated");
  } else {
    addProduct(data);
    showToast("Product added");
  }

  closeForm();
  renderTable();
});

function handleDelete(id) {
  const product = getProductById(id);
  const confirmed = confirm(`Delete "${product.name}"? This cannot be undone.`);

  if (!confirmed) {
    return;
  }

  deleteProduct(id);
  showToast("Product deleted");
  renderTable();
}

// ---------- Events ----------

// One listener for all Edit/Delete buttons in the table
tableBody.addEventListener("click", function (event) {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }

  if (button.dataset.action === "edit") {
    openForm(button.dataset.id);
  } else if (button.dataset.action === "delete") {
    handleDelete(button.dataset.id);
  }
});

addBtn.addEventListener("click", function () {
  openForm();
});

cancelBtn.addEventListener("click", closeForm);
searchInput.addEventListener("input", renderTable);
categoryFilter.addEventListener("change", renderTable);
sortSelect.addEventListener("change", renderTable);

// ---------- Start ----------
fillCategories();
renderTable();