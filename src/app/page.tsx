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
