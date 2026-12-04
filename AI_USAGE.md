# AI Usage

I used Claude (Anthropic) in a chat as my AI assistant for this assessment. I did not just ask it to "build the project". I worked with it step by step, in small portions, and I asked it to explain each part until I understood it.

## How I used AI

1. **Understanding the assessment and the business logic.** I pasted the task and asked Claude to explain it first. We listed the business rules (stock reduction, stock checks, cancel and restore, no double restore, completed order rule) before writing any code.
2. **Planning the functions, folder structure and setup.** I asked what functions and files were needed, how to structure the project, and how to set up the repo and folders from zero.
3. **Building features step by step, including event handling.** We built one module at a time (Products, Inventory, Orders, Activity Log, Dashboard). Claude explained patterns like form submit handlers, live search and filter listeners, popups, and event delegation for table buttons.
4. **Reviewing, testing and fixing.** I tested every step with a checklist, reported bugs, asked for simpler code when it was too complicated, and asked for explanations when I did not understand something.

## 1. Prompts I used

These are my real prompts, lightly cleaned up.

| # | My prompt | What I got | What I did with it |
|---|-----------|------------|--------------------|
| 1 | "Here is my assessment task. Understand it first and let's go step by step. I have not set up anything. We only have 2 days, so keep the UI medium level." | A summary of the task, the key business rules, a proposed architecture, a step plan and the setup commands. | Followed the plan, created the GitHub repo and folders, and made my first commit. |
| 2 | "We should not make the frontend one index.html. We should make separate files so the code is readable." | A multi-page structure with one HTML file per module and separate `core`, `services` and `pages` JavaScript folders. | Used this structure for the whole project. |
| 3 | "Stick to the assessment. Tell me anything we assume or add ourselves. Don't make it over-complicated. Explain the functions and code." | After each step, a list of assumptions and a function-by-function explanation. | Used the lists to decide what to keep (for example I removed the "processing" order status). |
| 4 | "In utils you made extra functions I don't understand. It should look human-coded. Remove unnecessary functions and keep the code simple and readable." | Simpler `utils.js`, `activityService.js` and `seed.js`. | Replaced my earlier files and re-tested the data layer. |
| 5 | "Give code in a smaller portion. You are giving too much code at once." | The Orders module split into four small parts (logic, list, create form, details and cancel). | Built and tested each part before asking for the next. |
| 6 | "I didn't understand the functions and business logic of orderService.js." | A plain-language walkthrough with a stock example (45, then 43, then back to 45) and a table showing where each rule is enforced. | Used it to prepare to explain the file in an interview. |
| 7 | "Shouldn't all products be on the dashboard so a customer can order from there?" | An explanation that the assessment describes an internal admin tool, so staff create orders for customers. | Kept the admin flow and did not build a storefront. |
| 8 | "There is a bug in the status modal: a completed order can still be cancelled." | A fix to hide the Cancelled option for completed orders, plus a check of the service guard. | Applied the fix and re-tested. |
| 9 | "Add good design and some animations." | A CSS-only polish: new colours, card fade-in, hover effects, popup and toast animations, and reduced-motion support. | Applied it and checked every page still looked right. |

## 2. Examples of AI-generated code I used

**Stock can never go negative.** `changeStock` is the only function that changes stock:

```js
const newStock = previousStock + amount;

if (newStock < 0) {
  throw new Error(`Not enough stock. "${product.name}" only has ${previousStock} in stock.`);
}
```

**Check everything before changing anything.** In `createOrder`, all items are checked first, and stock is reduced only after every check passes:

```js
if (item.quantity > product.stock) {
  throw new Error(`Not enough stock for "${product.name}". Available: ${product.stock}`);
}
// ...later, after the loop:
orderItems.forEach(function (item) {
  changeStock(item.productId, -item.quantity, "order", `Order ${order.orderNumber}`);
});
```

**No double restore on cancel.** `cancelOrder` stops if the order was already cancelled:

```js
if (order.status === "cancelled" || order.stockRestored) {
  throw new Error("This order is already cancelled");
}
```

**Event delegation for table buttons.** One listener handles every Edit and Delete button, even after the table is redrawn:

```js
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
```

## 3. Modifications I made or requested

- Chose a **multi-page structure** instead of one `index.html`.
- **Removed the "processing" order status.** Orders are only Pending, Completed or Cancelled, as in the assessment.
- Asked for `utils.js` to be **simplified**. The AI had added helpers I did not need (a `nowISO` wrapper, a complicated currency formatter, and a cap on the activity log), so they were removed.
- Decided on the **admin-tool scope**, with no customer storefront.
- Asked for the Orders module in **smaller parts** so I could test each one.
- Asked for a **nicer design and subtle animations**, kept CSS-only so there is no extra JavaScript to explain.
- Reported the **cancel bug** on completed orders, and the option was hidden in the popup.

## 4. How I tested the generated code

I tested after every step before moving on.

**Console test for the order logic** (Wireless Mouse starts at 45):

1. Create an order of 2 Mice. Stock becomes 43.
2. Cancel the order. Stock goes back to 45.
3. Cancel the same order again. It is blocked with "This order is already cancelled", and stock stays 45.
4. Create an order for 9999 Mice. It is blocked with a "Not enough stock" message, and no order is saved.

**Manual checklists per module**, covering:

| Area | What I checked |
|------|----------------|
| Products | Empty form errors, duplicate SKU, bad price and stock values, edit, delete with confirmation, search, category filter, sorting, refresh persistence |
| Inventory | Increase and decrease, decreasing below zero is blocked, empty or invalid quantity, default reason, threshold changes, low-stock and out-of-stock filter, history rows |
| Orders | Create with multiple products, not enough stock, same product twice, stock reduced after order, cancel restores stock, completed to Pending is blocked, cancelled orders cannot change, order details keep the old price after a product price change |
| Activity Log | One entry for each action type, newest first, HTML in names shown as plain text |
| Dashboard | Counts and revenue change correctly after create, cancel and complete, and low-stock and top-selling lists update |
| Responsive | Desktop, tablet and mobile widths, popups fit, tables scroll sideways inside their card |

I also checked the browser console for errors on every page.

## 5. An incorrect AI suggestion and how I handled it

**Problem:** In the order details popup, the status dropdown still offered **"Cancelled"** for a **completed** order, even though our business rule says a completed order should not be cancelled. This made the screen offer an action that the rules do not allow.

**How I found it:** While testing the status popup, I tried cancelling a completed order and saw that the option was available. I reported it.

**How it was fixed:** I did not rely on the screen alone. The fix hides the "Cancelled" option for completed orders in the popup, and the rule is also checked inside `cancelOrder` in the service ("A completed order cannot be cancelled"), so the rule is protected in two places. I re-tested: the completed order no longer shows the option, and cancelling a pending order still restores stock correctly.

**A smaller example:** The first version of `utils.js` was over-engineered, with several helper functions that were not needed. I asked for it to be simplified and removed the extras, which made the code easier for me to read and explain.

