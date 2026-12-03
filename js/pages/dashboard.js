import { seedIfEmpty } from "../core/seed.js";
import { showToast } from "../core/ui.js";

seedIfEmpty();
showToast("StockFlow loaded");