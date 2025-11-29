// src/components/RestaurantBuilder.tsx

"use client";

import { useEffect, useMemo, useState } from "react";
import { RestaurantConfig } from "@/config/restaurants";
import { FoodPreview } from "./FoodPreview";
import {
  SelectionState,
  SavedDish,
  loadMenu,
  saveDish,
} from "@/lib/menuStorage";

const FUN_ADJECTIVES = [
  "Magic",
  "Cozy",
  "Rainbow",
  "Dragon",
  "Galaxy",
  "Super",
  "Sunny",
  "Cheesy",
];

const FUN_NOUNS = [
  "Feast",
  "Pizza",
  "Slice",
  "Party",
  "Storm",
  "Surprise",
  "Festival",
  "Dream",
];

function wrapIndex(index: number, length: number) {
  return (index + length) % length;
}

type Props = {
  restaurant: RestaurantConfig;
};

export function RestaurantBuilder({ restaurant }: Props) {
  const [selections, setSelections] = useState<SelectionState>({});
  const [name, setName] = useState<string | null>(null);
  const [menu, setMenu] = useState<SavedDish[]>([]);
  const [showMenu, setShowMenu] = useState(false);

  // initialize selections and menu on mount
  useEffect(() => {
    const initial: SelectionState = {};
    for (const category of restaurant.categories) {
      initial[category.id] = 0;
    }
    setSelections(initial);
    setMenu(loadMenu(restaurant.id));
  }, [restaurant.id, restaurant.categories]);

  const currentSummary = useMemo(() => {
    return restaurant.categories
      .map((cat) => {
        const idx = selections[cat.id] ?? 0;
        const opt = cat.options[wrapIndex(idx, cat.options.length)];
        return opt?.label ?? "";
      })
      .filter(Boolean)
      .join(" • ");
  }, [restaurant, selections]);

  function updateCategory(categoryId: string, delta: number) {
    setSelections((prev) => {
      const cat = restaurant.categories.find((c) => c.id === categoryId);
      if (!cat) return prev;
      const currentIndex = prev[categoryId] ?? 0;
      const newIndex = wrapIndex(currentIndex + delta, cat.options.length);
      return { ...prev, [categoryId]: newIndex };
    });
  }

  function randomizeDish() {
    const next: SelectionState = {};
    for (const cat of restaurant.categories) {
      const randomIndex = Math.floor(Math.random() * cat.options.length);
      next[cat.id] = randomIndex;
    }
    setSelections(next);

    // generate fun name
    const adj = FUN_ADJECTIVES[Math.floor(Math.random() * FUN_ADJECTIVES.length)];
    const noun = FUN_NOUNS[Math.floor(Math.random() * FUN_NOUNS.length)];
    const mainCat = restaurant.categories.at(-1) ?? restaurant.categories[0];
    const mainIdx = next[mainCat.id] ?? 0;
    const mainWord =
      mainCat.options[mainIdx]?.label.split(" ")[0] ?? restaurant.name.split(" ")[0];

    setName(`${adj} ${mainWord} ${noun}`);
  }

  function nameDishManually() {
    const custom = window.prompt("What is your dish called?");
    if (!custom || !custom.trim()) return;
    setName(custom.trim());
  }

  function handleSave() {
    const dishName =
      name ||
      `${restaurant.emoji} ${restaurant.name.replace("Shop", "").trim()} Special`;

    const dish: SavedDish = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      restaurantId: restaurant.id,
      name: dishName,
      selections,
      createdAt: Date.now(),
    };

    saveDish(restaurant.id, dish);
    setMenu((prev) => [...prev, dish]);
    setShowMenu(true);
  }

  function loadDish(dish: SavedDish) {
    setSelections(dish.selections);
    setName(dish.name);
    setShowMenu(false);
  }

  return (
    <div className="w-full max-w-md rounded-3xl bg-white/90 shadow-2xl px-4 py-5 sm:px-5 sm:py-6">
      {/* Header */}
      <header className="flex items-center justify-between mb-2">
        <button
          onClick={() => {
            if (typeof window !== "undefined") {
              window.location.href = "/";
            }
          }}
          className="text-xs text-slate-500 flex items-center gap-1"
        >
          <span>←</span>
          <span>Street</span>
        </button>
        <div className="flex flex-col items-center gap-0.5">
          <div className="flex items-center gap-1 text-sm font-semibold text-slate-800">
            <span className="text-lg">{restaurant.emoji}</span>
            <span>{restaurant.name}</span>
          </div>
          <p className="text-[0.65rem] text-slate-500 max-w-[12rem] text-center leading-snug">
            {restaurant.description}
          </p>
        </div>
        <button
          onClick={() => setShowMenu(true)}
          className="text-xs rounded-full bg-slate-900/5 px-2 py-1 text-slate-600"
        >
          Menu ({menu.length})
        </button>
      </header>

      {/* Preview */}
      <FoodPreview restaurant={restaurant} selections={selections} />

      {/* Name */}
      <section className="mb-3">
        <div className="text-center text-sm font-semibold text-[#4f325e]">
          <span className="inline-block bg-white/90 px-3 py-1 rounded-full shadow-sm">
            {name ?? "✨ Tap \"Random Dish\" or \"Name It\" to give it a title!"}
          </span>
        </div>
      </section>

      {/* Controls */}
      <section className="flex flex-col gap-2.5 text-xs sm:text-sm">
        {restaurant.categories.map((cat) => {
          const idx = selections[cat.id] ?? 0;
          const safeIndex = wrapIndex(idx, cat.options.length);
          const current = cat.options[safeIndex];

          return (
            <div
              key={cat.id}
              className="rounded-2xl bg-[#f8f3ff] px-3 py-2.5"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[0.65rem] uppercase tracking-[0.18em] font-semibold text-[#7c6fa3]">
                  {cat.label}
                </span>
                <span className="text-xs font-semibold text-[#493a73]">
                  {current.label}
                </span>
              </div>
              <div className="flex gap-2 flex-wrap">
                <button
                  className="inline-flex items-center gap-1 rounded-full bg-white text-[#493a73] font-semibold px-3 py-1.5 shadow-sm active:translate-y-px"
                  onClick={() => updateCategory(cat.id, -1)}
                >
                  <span>⬅️</span>
                  Prev
                </button>
                <button
                  className="inline-flex items-center gap-1 rounded-full bg-white text-[#493a73] font-semibold px-3 py-1.5 shadow-sm active:translate-y-px"
                  onClick={() => updateCategory(cat.id, +1)}
                >
                  Next
                  <span>➡️</span>
                </button>
              </div>
            </div>
          );
        })}

        {/* Actions */}
        <div className="rounded-2xl bg-[#f8f3ff] px-3 py-2.5">
          <div className="flex flex-wrap gap-2">
            <button
              className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#ff7bb0] to-[#ff4f8b] text-white font-semibold px-3.5 py-1.5 shadow-md active:translate-y-px"
              onClick={randomizeDish}
            >
              <span>🎲</span>
              Random Dish
            </button>
            <button
              className="inline-flex items-center gap-1 rounded-full border border-dashed border-[#79689e66] bg-transparent text-[#493a73] font-semibold px-3.5 py-1.5 active:translate-y-px"
              onClick={nameDishManually}
            >
              <span>💬</span>
              Name It
            </button>
            <button
              className="inline-flex items-center gap-1 rounded-full bg-emerald-500/90 text-white font-semibold px-3.5 py-1.5 shadow-sm active:translate-y-px"
              onClick={handleSave}
            >
              <span>⭐</span>
              Save to Menu
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-3 text-center text-[0.65rem] text-slate-500">
        Made for kids on phones — tap, mix, and name your dishes. 🍕
      </footer>

      {/* Menu sheet */}
      {showMenu && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/30">
          <div className="w-full max-w-md bg-white rounded-t-3xl shadow-2xl p-4 max-h-[65vh] flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-semibold text-slate-800 flex items-center gap-1">
                <span>{restaurant.emoji}</span>
                <span>{restaurant.name} Menu</span>
              </div>
              <button
                className="text-xs text-slate-500"
                onClick={() => setShowMenu(false)}
              >
                Close ✕
              </button>
            </div>
            {menu.length === 0 ? (
              <p className="text-xs text-slate-500">
                No dishes yet. Create one and tap "Save to Menu".
              </p>
            ) : (
              <div className="mt-1 space-y-2 overflow-y-auto">
                {menu
                  .slice()
                  .reverse()
                  .map((dish) => (
                    <button
                      key={dish.id}
                      onClick={() => loadDish(dish)}
                      className="w-full text-left rounded-2xl border border-slate-100 bg-slate-50/80 px-3 py-2 flex items-center justify-between hover:bg-slate-100 active:translate-y-px"
                    >
                      <div className="flex flex-col">
                        <span className="text-xs font-semibold text-slate-800">
                          {dish.name}
                        </span>
                        <span className="text-[0.65rem] text-slate-500">
                          {restaurant.categories
                            .map((cat) => {
                              const idx = dish.selections[cat.id] ?? 0;
                              const safeIdx =
                                ((idx % cat.options.length) + cat.options.length) %
                                cat.options.length;
                              return cat.options[safeIdx]?.label ?? "";
                            })
                            .filter(Boolean)
                            .join(" • ")}
                        </span>
                      </div>
                      <span className="text-lg">{restaurant.emoji}</span>
                    </button>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

