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
            <div
              className={`absolute inset-[18%] rounded-full mix-blend-soft-light ${
                cheese?.className ?? "bg-[#ffe9a6]/80"
              }`}
            />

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

