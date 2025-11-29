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
        { id: "mozz", label: "Mozzarella", className: "bg-[#ffe9a6]/80" },
        { id: "cheddar", label: "Cheddar", className: "bg-[#ffd700]/80" },
        { id: "mix", label: "3-Cheese Mix", className: "bg-[#fff4d6]/90" },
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

