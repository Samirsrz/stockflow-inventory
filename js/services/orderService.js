import { KEYS, load, save } from "../core/storage.js";
import { generateId, formatPrice } from "../core/utils.js";
import { getProductById } from "./productService.js";
import { changeStock } from "./inventoryService.js";
import { logActivity } from "./activityService.js";

export function getOrders(){
    return load(KEYS.ORDERS)
}

export function getOrderById(id){
    return getOrders().find(function(order){
        return order.id===id
    })
}

export function createOrder(customerName, items){
  
    if(customerName.trim() === ""){
        throw new Error("Customer name is required");
    }

    if (items.length === 0) {
    throw new Error("Add at least one product to the order");
    }

    const orderItems = []
    let total= 0;
    
    items.forEach(function (item) {
        const product = getProductById(item.productId);

        if(!product){
            throw new Error("Product not found");
        }

        if(!Number.isInteger(item.quantity)|| item.quantity<=0){
            throw new Error ("Quantity must be a whole number greater than 0")
        }

         const alreadyAdded = orderItems.find(function (added) {
      return added.productId === item.productId;
    })
     
    if(alreadyAdded){
        throw new Error(`"${product.name}" is added more than once`)
    }
   
     if (item.quantity > product.stock) {
      throw new Error(`Not enough stock for "${product.name}". Available: ${product.stock}`);
    }

       orderItems.push({
      productId: product.id,
      name: product.name,
      sku: product.sku,
      price: product.price,
      quantity: item.quantity,
    });
    total += product.price * item.quantity;
  });

//  Step2 build the order
    
     const orders = getOrders();
     const now = new Date().toISOString()

     const order = {
         id: generateId("order"),
         orderNumber: "ORD-" + (1001 + orders.length),
         customerName: customerName.trim(),
         items: orderItems,
         total: Number(total.toFixed(2)),
         status: "pending",
         stockRestored: false,
         createdAt: now,
         updatedAt: now,
        
     }

  // Step 3: reduce the stock of every product
  orderItems.forEach(function (item) {
    changeStock(item.productId, -item.quantity, "order", `Order ${order.orderNumber}`);
  });

  // Step 4: save the order and log it
  orders.unshift(order);
  save(KEYS.ORDERS, orders);
  logActivity(
    "ORDER_CREATED",
    `Order ${order.orderNumber} created for ${order.customerName} (${formatPrice(order.total)})`
  );

  return order;
   
}

export function cancelOrder(id){
     const orders = getOrders();
     const order = orders.find(function(item){
        return item.id===id
     })
 
     if(!order){
        throw new Error("Order not found")
     }

     if(order.status==="cancelled" || order.stockRestored){
        throw new Error("This order is already cancelled")
     }

     if(order.status==="completed"){
        throw new Error("A completed order cannot be cancelled")
     }

    //  Put the stock back for every item (skip products were deleted)

    order.items.forEach(function(item){
        if(getProductById(item.productId)){
            changeStock(item.productId, item.quantity, "order-cancel", `Order ${order.orderNumber} cancelled`);
        }
    })

  order.status = "cancelled";
  order.stockRestored = true;
  order.updatedAt = new Date().toISOString();
  save(KEYS.ORDERS, orders);

  logActivity("ORDER_CANCELLED", `Order ${order.orderNumber} was cancelled and stock was restored`);
    

}


export function updateOrderStatus(id, newStatus){
     const order = getOrderById(id)
     if(!order){
        throw new Error("Order not found")
     }

     if(order.status==="cancelled"){
        throw new Error("A cancelled order cannot be changed")
     }
  
     if(order.status===newStatus){
        throw new Error( `The order is already ${newStatus}`)
     }

     if(order.status==="completed" && newStatus==="pending"){
         throw new Error("A completed order cannot be moved back to Pending")
     }
    // Cancelling has extra work (restoring stock), so it has its own function
     if (newStatus === "cancelled") {
      cancelOrder(id);
      return;
     }

    const orders = getOrders();
    const saved = orders.find(function (item) {
      return item.id === id;
    });

    const oldStatus = saved.status;
    saved.status = newStatus;
    saved.updatedAt = new Date().toISOString();
    save(KEYS.ORDERS, orders);

    logActivity("ORDER_STATUS_CHANGED", `Order ${saved.orderNumber} changed from ${oldStatus} to ${newStatus}`);

    }
