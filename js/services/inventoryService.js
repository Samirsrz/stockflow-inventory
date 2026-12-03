import { KEYS, load, save } from "../core/storage.js";
import { generateId } from "../core/utils.js";
import { getProducts, getProductById } from "./productService.js";
import { logActivity } from "./activityService.js";


export function getAdjustments() {
    return load(KEYS.ADJUSTMENTS)
}

// Changes a product's stock and saves a record in the history.
// amount: positive adds stock, negative removes stock.
// type: "increase", "decrease" (manual), or "order" / "order-cancel" (used later by Orders).
// Throws an error if the stock would go below 0.

export function changeStock(productId, amount, type, reason){
     const products = getProducts()
     const product = products.find(function(item){
        return item.id === productId
     })

     if(!product){
        throw new Error("Product not found")
     }
   
     const previousStock = product.stock;

      const newStock = previousStock + amount;

      if(newStock<0){
        throw new Error(`Not enough stock. "${product.name}" only has ${previousStock} in stock.`);
      }
 
      product.stock = newStock;
      product.updatedAt = new Date().toISOString()
      save(KEYS.PRODUCTS, products)

      const adjustments = getAdjustments()
      adjustments.unshift({
          productId: productId,
          productName: product.name,
          type: type,
          quantity: amount,
          previousStock: previousStock,
          id: generateId("adj"),
          reason: reason,
          newStock: newStock,
          createdAt: new Date().toISOString(),
      })
      save(KEYS.ADJUSTMENTS, adjustments)

}

// Manual stock change from the Inventory page.
// direction is "increase" or "decrease", quantity is always a positive number.
export function adjustStocks(productId, direction, quantity, reason){
   if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new Error("Quantity must be a whole number greater than 0");
  }

  let amount = quantity;
  if (direction === "decrease") {
    amount = -quantity;
  }

  let finalReason = reason.trim();
  if (finalReason === "") {
    finalReason = "Manual adjustment";
  }

  changeStock(productId, amount, direction, finalReason);

  const product = getProductById(productId);
  if (direction === "increase") {
    logActivity("STOCK_ADJUSTED", `Stock of "${product.name}" increased by ${quantity} (now ${product.stock})`);
  } else {
    logActivity("STOCK_ADJUSTED", `Stock of "${product.name}" decreased by ${quantity} (now ${product.stock})`);
  }
}



export function updateThreshold(productId, threshold) {
  if (!Number.isInteger(threshold) || threshold < 0) {
    throw new Error("Threshold must be a whole number, 0 or more");
  }

  const products = getProducts();
  const product = products.find(function (item) {
    return item.id === productId;
  });

  product.lowStockThreshold = threshold;
  product.updatedAt = new Date().toISOString();
  save(KEYS.PRODUCTS, products);

  logActivity("THRESHOLD_UPDATED", `Low-stock threshold of "${product.name}" set to ${threshold}`);
}