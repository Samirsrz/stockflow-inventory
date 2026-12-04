import { seedIfEmpty } from "../core/seed.js";
import { escapeHtml, formatDate } from "../core/utils.js";
import { getActivities } from "../services/activityService.js";

seedIfEmpty();

const activityTable = document.getElementById("activityTable");
const activityEmpty = document.getElementById("activityEmpty");

// Readable names for the "Action" column
const typeLabels = {
  PRODUCT_CREATED: "Product created",
  PRODUCT_UPDATED: "Product updated",
  PRODUCT_DELETED: "Product deleted",
  STOCK_ADJUSTED: "Stock adjusted",
  THRESHOLD_UPDATED: "Threshold updated",
  ORDER_CREATED: "Order created",
  ORDER_STATUS_CHANGED: "Order status changed",
  ORDER_CANCELLED: "Order cancelled",
};

function renderActivities() {
  const activities = getActivities();

  if (activities.length === 0) {
    activityTable.innerHTML = "";
    activityEmpty.hidden = false;
    return;
  }

  activityEmpty.hidden = true;

  activityTable.innerHTML = activities
    .map(function (item) {
      return `
        <tr>
          <td>${formatDate(item.createdAt)}</td>
          <td>${typeLabels[item.type] || item.type}</td>
          <td>${escapeHtml(item.description)}</td>
        </tr>`;
    })
    .join("");
}

renderActivities();