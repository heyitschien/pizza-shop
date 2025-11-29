// src/lib/menuStorage.ts

export type SelectionState = Record<string, number>;

export type SavedDish = {
  id: string;
  restaurantId: string;
  name: string;
  selections: SelectionState;
  createdAt: number;
};

const STORAGE_PREFIX = "my-food-street:menu:";

function getKey(restaurantId: string) {
  return `${STORAGE_PREFIX}${restaurantId}`;
}

export function loadMenu(restaurantId: string): SavedDish[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(getKey(restaurantId));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedDish[];
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

export function saveDish(restaurantId: string, dish: SavedDish) {
  if (typeof window === "undefined") return;
  const menu = loadMenu(restaurantId);
  const updated = [...menu, dish];
  window.localStorage.setItem(getKey(restaurantId), JSON.stringify(updated));
}

