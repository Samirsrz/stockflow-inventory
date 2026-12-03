import { KEYS, load, save } from "../core/storage.js";
import { generateId } from "../core/utils.js";

// Adds a new entry at the top of the log
export function logActivity(type, description) {
  const activities = load(KEYS.ACTIVITIES);

  activities.unshift({
    id: generateId("act"),
    type: type,
    description: description,
    createdAt: new Date().toISOString(),
  });

  save(KEYS.ACTIVITIES, activities);
}

export function getActivities() {
  return load(KEYS.ACTIVITIES);
}