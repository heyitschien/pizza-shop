// src/app/restaurant/[id]/page.tsx

import { notFound } from "next/navigation";
import { getRestaurantById } from "@/config/restaurants";
import { RestaurantBuilder } from "@/components/RestaurantBuilder";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function RestaurantPage({ params }: Props) {
  const { id } = await params;
  const restaurant = getRestaurantById(id);

  if (!restaurant) {
    return notFound();
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_#ffeef7_0,_#ffe1c7_40%,_#f5c3ff_100%)] flex items-center justify-center p-4">
      <RestaurantBuilder restaurant={restaurant} />
    </main>
  );
}

