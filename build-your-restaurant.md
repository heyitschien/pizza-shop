Nice, let’s ship **v1 of “My Food Street – Pizza Shop”**. 🍕✨
Below is a full **Next.js + Tailwind** build you can drop into a fresh project and then let Cursor’s agent refactor/extend.

---

## 0️⃣ Create the base project

If you haven’t already:

```bash
npx create-next-app@latest my-food-street \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --import-alias "@/*"
cd my-food-street
```

Tailwind is already wired up by the generator, so we just add our files.

---

## 1️⃣ `src/config/restaurants.ts`

A single config file for all restaurants (we’ll start with **Pizza Shop**).

```ts
// src/config/restaurants.ts

export type Option = {
  id: string;
  label: string;
  className?: string;      // For colored layers
  emojis?: string[];       // For toppings/decoration
};

export type OptionCategory = {
  id: string;              // "base", "sauce", "toppings"
  label: string;           // "Base", "Sauce"
  type: "single";          // Keeping simple for now
  options: Option[];
};

export type RestaurantConfig = {
  id: string;              // "pizza"
  name: string;            // "Pizza Shop"
  emoji: string;           // "🍕"
  description: string;
  categories: OptionCategory[];
};

export const pizzaConfig: RestaurantConfig = {
  id: "pizza",
  name: "Pizza Shop",
  emoji: "🍕",
  description: "Build cozy, silly pizzas and give them fun names.",
  categories: [
    {
      id: "base",
      label: "Crust",
      type: "single",
      options: [
        { id: "thin", label: "Thin Crust", className: "bg-[#f9d7a5]" },
        { id: "thick", label: "Thick Crust", className: "bg-[#f3b97c]" },
        { id: "stuffed", label: "Stuffed Crust", className: "bg-[#f1cd92]" },
      ],
    },
    {
      id: "sauce",
      label: "Sauce",
      type: "single",
      options: [
        { id: "tomato", label: "Tomato Sauce", className: "bg-[#e14b3b]" },
        { id: "white", label: "White Sauce", className: "bg-[#f7f2df]" },
        { id: "pesto", label: "Pesto Sauce", className: "bg-[#71b77b]" },
      ],
    },
    {
      id: "cheese",
      label: "Cheese",
      type: "single",
      options: [
        { id: "mozz", label: "Mozzarella" },
        { id: "cheddar", label: "Cheddar" },
        { id: "mix", label: "3-Cheese Mix" },
      ],
    },
    {
      id: "toppings",
      label: "Toppings",
      type: "single",
      options: [
        { id: "pep", label: "Pepperoni Party", emojis: ["🍕", "🍕", "🍕"] },
        { id: "veg", label: "Veggie Garden", emojis: ["🍅", "🫑", "🍄"] },
        { id: "pine", label: "Pineapple Surprise", emojis: ["🍍"] },
        { id: "meat", label: "Meat Lovers", emojis: ["🥓", "🍖"] },
      ],
    },
  ],
};

export const RESTAURANTS: RestaurantConfig[] = [pizzaConfig];

export function getRestaurantById(id: string): RestaurantConfig | undefined {
  return RESTAURANTS.find((r) => r.id === id);
}
```

---

## 2️⃣ Menu storage helpers – `src/lib/menuStorage.ts`

Simple localStorage management for saved dishes.

```ts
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
```

---

## 3️⃣ Food preview – `src/components/FoodPreview.tsx`

Pizza-specific visual for now (Cursor can extend per restaurant type later).

```tsx
// src/components/FoodPreview.tsx

"use client";

import { RestaurantConfig, OptionCategory } from "@/config/restaurants";
import type { SelectionState } from "@/lib/menuStorage";

type FoodPreviewProps = {
  restaurant: RestaurantConfig;
  selections: SelectionState;
};

function getOption(
  categories: OptionCategory[],
  categoryId: string,
  index: number
) {
  const cat = categories.find((c) => c.id === categoryId);
  if (!cat) return undefined;
  const safeIndex = ((index % cat.options.length) + cat.options.length) % cat.options.length;
  return cat.options[safeIndex];
}

export function FoodPreview({ restaurant, selections }: FoodPreviewProps) {
  if (restaurant.id === "pizza") {
    return (
      <PizzaPreview restaurant={restaurant} selections={selections} />
    );
  }

  // fallback – simple placeholder
  return (
    <div className="w-full flex items-center justify-center py-6">
      <div className="w-48 h-40 rounded-3xl bg-white/80 shadow-lg flex items-center justify-center text-slate-400 text-sm">
        Preview not implemented yet.
      </div>
    </div>
  );
}

function PizzaPreview({
  restaurant,
  selections,
}: {
  restaurant: RestaurantConfig;
  selections: SelectionState;
}) {
  const { categories } = restaurant;

  const base = getOption(categories, "base", selections["base"] ?? 0);
  const sauce = getOption(categories, "sauce", selections["sauce"] ?? 0);
  const cheese = getOption(categories, "cheese", selections["cheese"] ?? 0);
  const toppings = getOption(categories, "toppings", selections["toppings"] ?? 0);

  return (
    <div className="flex items-center justify-center py-4">
      <div className="relative w-44 h-44 flex items-end justify-center">
        {/* Plate */}
        <div className="absolute bottom-0 w-[80%] h-4 bg-gradient-to-b from-white to-indigo-100 rounded-full shadow-md" />

        {/* Pizza card */}
        <div className="relative w-40 h-40 rounded-[32px] bg-white/90 shadow-2xl flex flex-col items-center justify-center">
          {/* Pizza layers */}
          <div className="relative w-28 h-28">
            {/* crust */}
            <div
              className={`absolute inset-0 rounded-full shadow-sm ${
                base?.className ?? "bg-[#f9d7a5]"
              }`}
            />
            {/* sauce */}
            <div
              className={`absolute inset-[10%] rounded-full ${
                sauce?.className ?? "bg-[#e14b3b]"
              }`}
            />
            {/* cheese overlay */}
            <div className="absolute inset-[18%] rounded-full bg-[#ffe9a6]/80 mix-blend-soft-light" />

            {/* toppings as emojis */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative w-[80%] h-[80%]">
                {(toppings?.emojis ?? []).map((emoji, idx) => {
                  const angle = (idx / (toppings!.emojis!.length || 1)) * Math.PI * 2;
                  const radius = 26;
                  const x = Math.cos(angle) * radius;
                  const y = Math.sin(angle) * radius;
                  return (
                    <span
                      key={idx}
                      className="absolute text-xl drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]"
                      style={{
                        left: `calc(50% + ${x}px)`,
                        top: `calc(50% + ${y}px)`,
                        transform: "translate(-50%, -50%)",
                      }}
                    >
                      {emoji}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Label strip */}
          <div className="mt-3 px-3 py-1 rounded-full bg-slate-900/5 text-[0.65rem] uppercase tracking-[0.16em] text-slate-600 font-semibold whitespace-nowrap">
            {`${base?.label ?? "Crust"} • ${sauce?.label ?? "Sauce"} • ${
              cheese?.label ?? "Cheese"
            }`}
          </div>
        </div>
      </div>
    </div>
  );
}
```

---

## 4️⃣ Restaurant builder – `src/components/RestaurantBuilder.tsx`

Main interactive component: controls + preview + menu.

```tsx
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
            {name ?? "✨ Tap “Random Dish” or “Name It” to give it a title!"}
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
                No dishes yet. Create one and tap “Save to Menu”.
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
```

---

## 5️⃣ Street view – `src/app/page.tsx`

Landing page with “Food Street” and a card for the Pizza Shop.

```tsx
// src/app/page.tsx

import { RESTAURANTS } from "@/config/restaurants";
import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_#ffeef7_0,_#ffe1c7_40%,_#f5c3ff_100%)] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <header className="text-center mb-5">
          <h1 className="text-2xl font-extrabold tracking-wide text-[#ff4f8b]">
            My Food Street
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Tap a shop to start mixing ingredients, naming dishes, and saving
            your favorites.
          </p>
        </header>

        <div className="space-y-3">
          {RESTAURANTS.map((r) => (
            <Link
              key={r.id}
              href={`/restaurant/${r.id}`}
              className="block rounded-3xl bg-white/90 shadow-lg px-4 py-3 flex items-center justify-between active:translate-y-px"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#f8f3ff] flex items-center justify-center text-2xl">
                  {r.emoji}
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-slate-800">
                    {r.name}
                  </span>
                  <span className="text-[0.7rem] text-slate-500">
                    {r.description}
                  </span>
                </div>
              </div>
              <span className="text-xs text-slate-400">Tap to play →</span>
            </Link>
          ))}
        </div>

        <footer className="mt-5 text-center text-[0.65rem] text-slate-500">
          Designed for phones — just tap, no reading required. 🍕🧁
        </footer>
      </div>
    </main>
  );
}
```

---

## 6️⃣ Restaurant route – `src/app/restaurant/[id]/page.tsx`

Dynamic route that loads the config and renders `RestaurantBuilder`.

```tsx
// src/app/restaurant/[id]/page.tsx

import { notFound } from "next/navigation";
import { getRestaurantById } from "@/config/restaurants";
import { RestaurantBuilder } from "@/components/RestaurantBuilder";

type Props = {
  params: { id: string };
};

export default function RestaurantPage({ params }: Props) {
  const restaurant = getRestaurantById(params.id);

  if (!restaurant) {
    return notFound();
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_#ffeef7_0,_#ffe1c7_40%,_#f5c3ff_100%)] flex items-center justify-center p-4">
      <RestaurantBuilder restaurant={restaurant} />
    </main>
  );
}
```

---

## 7️⃣ Layout (you can keep mostly default)

Just make sure `body` uses full-height background nicely. You can tweak `src/app/layout.tsx` a bit if you want, but the default from create-next-app is fine.

---

### How to use this with Cursor

1. Create the project with `create-next-app` (as above).
2. Add the files:

* `src/config/restaurants.ts`
* `src/lib/menuStorage.ts`
* `src/components/FoodPreview.tsx`
* `src/components/RestaurantBuilder.tsx`
* `src/app/page.tsx`
* `src/app/restaurant/[id]/page.tsx`

3. Run:

```bash
npm run dev
```

Open `http://localhost:3000` on your phone/laptop → you’ll see **Food Street** → tap **Pizza Shop** → full builder with:

* live pizza preview
* per-part controls
* randomizer + name
* save to menu + menu sheet

Then you can tell Cursor’s agent things like:

> “Add a Ramen Shop and Smoothie Shop following the pizza config pattern and extend FoodPreview to render ramen and smoothie visuals.”

If you’d like, I can next give you **ready-made ramen + smoothie configs + preview variants** to plug in.
