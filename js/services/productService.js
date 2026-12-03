import { KEYS, load, save } from "../core/storage.js";
import { generateId } from "../core/utils.js";
import { logActivity } from "./activityService.js";

export const categories = ["Electronics", "Stationery", "Home", "Accessories", "Other"];


export function getProducts() {
  return load(KEYS.PRODUCTS);
}

export function getProductById(id) {
  return getProducts().find(function (product) {
    return product.id === id;
  });
}


// Returns "out", "low" or "ok". Inventory and Dashboard will reuse this.
export function getStockStatus(product) {
  if (product.stock === 0) {
    return "out";
  }
  if (product.stock <= product.lowStockThreshold) {
    return "low";
  }
  return "ok";
}



export function validateProduct(data, editingId) {
  const errors = {};

  if (data.name.trim() === "") {
    errors.name = "Name is required";
  }

  const sku = data.sku.trim().toLowerCase();
  if (sku === "") {
    errors.sku = "SKU is required";
  } else {
    const duplicate = getProducts().find(function (product) {
      return product.sku.toLowerCase() === sku && product.id !== editingId;
    });
    if (duplicate) {
      errors.sku = "This SKU already exists";
    }
  }

  if (data.category === "") {
    errors.category = "Please choose a category";
  }

  if (isNaN(data.price) || data.price <= 0) {
    errors.price = "Price must be greater than 0";
  }

  if (!Number.isInteger(data.stock) || data.stock < 0) {
    errors.stock = "Stock must be a whole number, 0 or more";
  }

  if (!Number.isInteger(data.lowStockThreshold) || data.lowStockThreshold < 0) {
    errors.lowStockThreshold = "Threshold must be a whole number, 0 or more";
  }

  return errors;
}


export function addProduct(data) {
  const products = getProducts();
  const now = new Date().toISOString();

  const product = {
    id: generateId("prod"),
    name: data.name.trim(),
    sku: data.sku.trim(),
    category: data.category,
    price: data.price,
    stock: data.stock,
    lowStockThreshold: data.lowStockThreshold,
    createdAt: now,
    updatedAt: now,
  };

  products.push(product);
  save(KEYS.PRODUCTS, products);
  logActivity("PRODUCT_CREATED", `Product "${product.name}" (${product.sku}) was created`);
}

// Updates everything except stock (stock changes happen on the Inventory page)
export function updateProduct(id, data) {
  const products = getProducts();
  const product = products.find(function (item) {
    return item.id === id;
  });

  product.name = data.name.trim();
  product.sku = data.sku.trim();
  product.category = data.category;
  product.price = data.price;
  product.lowStockThreshold = data.lowStockThreshold;
  product.updatedAt = new Date().toISOString();

  save(KEYS.PRODUCTS, products);
  logActivity("PRODUCT_UPDATED", `Product "${product.name}" (${product.sku}) was updated`);
}



export function deleteProduct(id) {
  const products = getProducts();
  const product = products.find(function (item) {
    return item.id === id;
  });

  const remaining = products.filter(function (item) {
    return item.id !== id;
  });

  save(KEYS.PRODUCTS, remaining);
  logActivity("PRODUCT_DELETED", `Product "${product.name}" (${product.sku}) was deleted`);
}