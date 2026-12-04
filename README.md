# StockFlow - Smart Inventory & Order Management System

An internal admin tool for a fictional e-commerce business. An admin can manage products, track stock, create and process customer orders, and see basic business numbers on a dashboard.

Built for the Full-stack Developer Intern technical assessment using **HTML5, CSS3, vanilla JavaScript (ES6+), LocalStorage, Git and GitHub**. No frontend frameworks.

- **Live demo:** `<add your GitHub Pages link here>`
- **Repository:** `<add your GitHub repo link here>`

## Features

**Dashboard**
- Total products, total orders and total revenue
- Low-stock count and a list of low-stock and out-of-stock products
- Recent orders (latest 5) and top-selling products (top 5)
- All numbers are calculated from the saved data every time the page loads

**Product Management**
- Add, edit and delete products (delete asks for confirmation)
- Search by name or SKU, filter by category, sort by price or stock
- Validation: required fields, unique SKU, price above 0, whole-number stock and threshold

**Inventory Management**
- View current stock, with In stock, Low stock and Out of stock labels
- Increase or decrease stock with an optional reason
- Set a low-stock threshold for each product
- Filter low-stock and out-of-stock products
- Stock adjustment history (before and after values)
- Stock can never become negative

**Order Management**
- Create orders with several products and quantities (live total in the form)
- View order details, search by order number or customer, filter by status
- Update status (Pending, Completed, Cancelled) and cancel orders with confirmation

**Activity Log**
- Records product changes, stock adjustments, threshold changes, order creation, status changes and cancellations
- Each entry has a description and a timestamp, newest first

**UI/UX**
- Responsive layout for desktop, tablet and mobile
- Loading and empty states, success and error messages
- Confirmation before destructive actions
- Subtle CSS-only animations (they turn off for users who prefer reduced motion)

## Business Rules and Where They Are Enforced

| Rule | Where |
|------|-------|
| Creating an order reduces stock | `createOrder` in `orderService.js` |
| An order is rejected if stock is not enough (nothing changes) | `createOrder` checks every item before changing any stock |
| Cancelling an order restores stock | `cancelOrder` in `orderService.js` |
| Cancelling twice does not restore twice | First check in `cancelOrder` (`status` and `stockRestored`) |
| A completed order cannot go back to Pending | `updateOrderStatus` in `orderService.js` |
| Stock never becomes negative | `changeStock` in `inventoryService.js` |

All rules live in the service files, not in the page code, so the screen cannot bypass them.

## Assumptions and Decisions

The assessment does not define everything, so these are the choices I made:

- **Order statuses** are Pending, Completed and Cancelled only.
- **A completed order cannot be cancelled**, and a cancelled order cannot be changed.
- **Total orders** counts all orders, including cancelled ones.
- **Total revenue** counts every order except cancelled ones (Pending and Completed both count).
- **Low-stock products** includes products that are out of stock.
- **Top-selling** products are counted by units sold in non-cancelled orders.
- **SKU must be unique** (not case-sensitive).
- **Stock is set when a product is created.** After that, stock changes only through the Inventory page so every change is recorded in the history.
- **Categories** come from a fixed list: Electronics, Stationery, Home, Accessories, Other.
- **Orders keep a copy** of each product's name, SKU and price at the time of the order, so later edits do not change old orders.
- **Order numbers** look like `ORD-1001` to make orders easier to read.
- **Currency** is shown in USD.
- **Deleting a product** is allowed and is recorded in the Activity Log.
- StockFlow is an **admin tool**: staff create orders on behalf of customers. There is no customer storefront.

## Tech Stack

- HTML5, CSS3 (Flexbox, Grid, media queries, animations)
- Vanilla JavaScript (ES6+ modules)
- LocalStorage for data
- Git and GitHub, deployed with GitHub Pages

## Project Structure

```
stockflow-inventory/
├── index.html            # Dashboard
├── products.html
├── inventory.html
├── orders.html
├── activity.html
├── css/
│   └── style.css
├── js/
│   ├── core/             # shared helpers
│   │   ├── storage.js    # LocalStorage read and write
│   │   ├── utils.js      # ids, price and date formatting, HTML escaping
│   │   ├── seed.js       # demo data on first run
│   │   └── ui.js         # toast messages and status labels
│   ├── services/         # business logic (no screen code)
│   │   ├── productService.js
│   │   ├── inventoryService.js
│   │   ├── orderService.js
│   │   ├── activityService.js
│   │   └── dashboardService.js
│   └── pages/            # screen code, one file per page
│       ├── dashboard.js
│       ├── products.js
│       ├── inventory.js
│       ├── orders.js
│       └── activity.js
├── screenshots/
├── README.md
└── AI_USAGE.md
```

The rule behind the structure: **services own the data and the rules, pages own the screen.** Pages never touch LocalStorage directly.

## Data Model

| Entity | Fields |
|--------|--------|
| Product | `id, name, sku, category, price, stock, lowStockThreshold, createdAt, updatedAt` |
| Order | `id, orderNumber, customerName, items[], total, status, stockRestored, createdAt, updatedAt` |
| Order item | `productId, name, sku, price, quantity` |
| Stock adjustment | `id, productId, productName, type, quantity, previousStock, newStock, reason, createdAt` |
| Activity | `id, type, description, createdAt` |

## Setup and Run Locally

The app uses ES modules, so it must be opened through a local server. Double-clicking `index.html` will not work.

1. Clone the repository:

   ```bash
   git clone <your-repo-url>
   cd stockflow-inventory
   ```

2. Start a local server with any one of these:

   - **VS Code:** install the *Live Server* extension, right-click `index.html` and choose *Open with Live Server*
   - **Node.js:** `npx serve`
   - **Python:** `python -m http.server 5500`

3. Open the address shown in the terminal (for example `http://localhost:5500`).

No install step or build step is needed.

## Data and Demo Data

- Data is saved in your browser's **LocalStorage**, so it stays after a refresh but is separate for each browser and device.
- On the very first visit, 8 fictional demo products are added (including some low-stock and one out-of-stock product) so the app is not empty.
- To reset everything, open the browser console and run:

  ```js
  localStorage.clear()
  ```

  Then refresh the page. The demo data will be created again.

## Deployment

The site is deployed with GitHub Pages from the `main` branch (root folder). Each `git push` updates the live site automatically.

## Screenshots

Screenshots are in the `screenshots/` folder.

| Page | File |
|------|------|
| Dashboard | `screenshots/dashboard.png` |
| Products | `screenshots/products.png` |
| Inventory | `screenshots/inventory.png` |
| Orders | `screenshots/orders.png` |
| Order details | `screenshots/order-details.png` |
| Activity Log | `screenshots/activity-log.png` |
| Mobile view | `screenshots/mobile.png` |

## AI Usage

I used an AI assistant while building this project. The details are in [AI_USAGE.md](AI_USAGE.md).