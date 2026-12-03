// Creates a unique id like "prod-1733300000000-482"
export function generateId(prefix) {
  return prefix + "-" + Date.now() + "-" + Math.floor(Math.random() * 1000);
}

// 24.5 -> "$24.50"
export function formatPrice(amount) {
  return "$" + Number(amount).toFixed(2);
}

// "2026-12-04T10:30:00.000Z" -> readable date and time
export function formatDate(isoString) {
  return new Date(isoString).toLocaleString();
}

// Makes user text safe before we put it inside innerHTML
export function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}