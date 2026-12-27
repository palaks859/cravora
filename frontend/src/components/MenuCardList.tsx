import { useMemo, useState } from "react";
import { Clock, Flame, Plus, Search, ShieldCheck } from "lucide-react";
import type { Profile } from "../api";
import { FoodImage } from "./FoodImage";

export interface DishResult {
  id: number;
  name: string;
  price: number;
  veg: boolean;
  jain: boolean;
  contains_egg?: boolean;
  spice?: string;
  allergens?: string[];
  eta_minutes?: number;
  blocked?: boolean;
  blocked_reasons?: string[];
}

type FilterKey = "all" | "jain" | "mild" | "spicy" | "under250" | "allergen_free";

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "jain", label: "Jain" },
  { key: "mild", label: "Mild" },
  { key: "spicy", label: "Spicy" },
  { key: "under250", label: "Under ₹250" },
  { key: "allergen_free", label: "Allergen-Free" },
];

interface MenuCardListProps {
  restaurantName?: string;
  dishes: DishResult[];
  profile: Profile | null;
  onAddDish: (dish: DishResult) => void;
}

function VegEmblem({ veg, jain }: { veg: boolean; jain?: boolean }) {
  return (
    <span
      title={jain ? "Jain Friendly" : veg ? "Vegetarian" : "Non-Vegetarian"}
      className={`w-4 h-4 rounded-[4px] border-[1.5px] bg-white flex items-center justify-center shrink-0 ${
        veg ? "border-[#15803D]" : "border-[#DC2626]"
      }`}
    >
      <span className={`w-2 h-2 rounded-full ${veg ? "bg-[#15803D]" : "bg-[#DC2626]"}`} />
    </span>
  );
}

function isSafePick(dish: DishResult, profile: Profile | null): boolean {
  if (dish.blocked) return false;
  if (!profile) return true;

  if (profile.diet === "jain" && !dish.jain) return false;
  if (profile.diet === "veg" && (!dish.veg || dish.contains_egg)) return false;
  if (profile.diet === "eggetarian" && !dish.veg && !dish.contains_egg) return false;

  const userAllergens = (profile.allergens || []).map((a) => a.toLowerCase().trim());
  const dishAllergens = (dish.allergens || []).map((a) => a.toLowerCase().trim());
  if (userAllergens.some((ua) => dishAllergens.includes(ua))) return false;

  if (profile.budget > 0 && dish.price > profile.budget) return false;

  return true;
}

export function MenuCardList({
  restaurantName,
  dishes,
  profile,
  onAddDish,
}: MenuCardListProps) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterKey>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return dishes.filter((d) => {
      if (q && !d.name.toLowerCase().includes(q)) return false;
      if (filter === "jain" && !d.jain) return false;
      if (filter === "mild" && (d.spice || "").toLowerCase() !== "mild") return false;
      if (filter === "spicy" && !["spicy", "hot", "medium"].includes((d.spice || "").toLowerCase()))
        return false;
      if (filter === "under250" && d.price > 250) return false;
      if (filter === "allergen_free" && d.allergens && d.allergens.length > 0) return false;
      return true;
    });
  }, [dishes, query, filter]);

  return (
    <div className="w-full max-w-[96%] rounded-[20px] bg-white border border-[#E7E5E4] shadow-[0_6px_24px_rgba(28,25,23,0.05)] overflow-hidden">
      {/* Header + Search + Filter Chips */}
      <div className="px-4 py-3.5 bg-[#F8F7F4] border-b border-[#E7E5E4] space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-display text-sm font-extrabold text-[#1C1917]">
              {restaurantName ? `${restaurantName} — Menu` : "Menu"}
            </p>
            <p className="text-[11px] text-[#57534E] tabular-nums">
              Showing {filtered.length} of {dishes.length} dishes
            </p>
          </div>

          <div className="relative w-full sm:w-48">
            <Search className="w-3.5 h-3.5 text-[#A8A29E] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search dishes…"
              className="w-full pl-8 pr-3 py-1.5 rounded-full border border-[#D6D3D1] bg-white text-xs text-[#1C1917] placeholder:text-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-[#1C1917]/15 focus:border-[#1C1917]"
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          {FILTERS.map((f) => {
            const active = filter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilter(f.key)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap border transition cursor-pointer ${
                  active
                    ? "bg-[#1C1917] border-[#1C1917] text-white shadow-xs"
                    : "bg-white border-[#E7E5E4] text-[#57534E] hover:border-[#D6D3D1] hover:text-[#1C1917]"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Dish Rows */}
      {filtered.length === 0 ? (
        <div className="p-6 text-center text-xs text-[#57534E]">
          No dishes match this filter.{" "}
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setFilter("all");
            }}
            className="text-[#0F766E] font-bold hover:underline cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#F4F3EF]">
          {filtered.map((dish) => {
            const safePick = isSafePick(dish, profile);
            return (
              <div
                key={dish.id}
                className={`group p-3.5 sm:p-4 flex items-center justify-between gap-3.5 transition ${
                  dish.blocked ? "bg-[#FEF2F2]/40 opacity-80" : "hover:bg-[#F8F7F4]/80"
                }`}
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <VegEmblem veg={dish.veg} jain={dish.jain} />
                    <h5 className="font-display font-bold text-sm text-[#1C1917] leading-snug">
                      {dish.name}
                    </h5>
                    {safePick && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D] border border-[#BBF7D0]">
                        <ShieldCheck className="w-2.5 h-2.5" />
                        Safe Pick
                      </span>
                    )}
                    {dish.jain && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#ECFDF5] text-[#0F766E]">
                        Jain
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-[#1C1917] tabular-nums">
                      ₹{dish.price.toFixed(0)}
                    </span>
                    {dish.eta_minutes && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#57534E] tabular-nums">
                        <Clock className="w-3 h-3 text-[#C2410C]" />
                        {dish.eta_minutes} mins
                      </span>
                    )}
                    {dish.spice && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#F4F3EF] text-[#C2410C] capitalize">
                        <Flame className="w-2.5 h-2.5" />
                        {dish.spice}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {dish.allergens &&
                      dish.allergens.map((alg) => (
                        <span
                          key={alg}
                          className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#FEF3C7] text-[#92400E] capitalize"
                        >
                          Contains {alg}
                        </span>
                      ))}
                    {dish.blocked && dish.blocked_reasons && dish.blocked_reasons.length > 0 && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#FEE2E2] text-[#DC2626]">
                        Blocked: {dish.blocked_reasons[0]}
                      </span>
                    )}
                  </div>
                </div>

                {/* Square Dish Thumbnail + Add Button */}
                <div className="relative flex flex-col items-center shrink-0">
                  <FoodImage
                    query={`${dish.name} ${restaurantName || ""}`}
                    alt={dish.name}
                    className="w-20 h-20 rounded-2xl border border-[#E7E5E4] shadow-xs"
                    imgClassName="group-hover:scale-105 transition-transform duration-300"
                    iconSize="sm"
                  />
                  <button
                    type="button"
                    disabled={dish.blocked}
                    onClick={() => onAddDish(dish)}
                    className="-mt-3 relative z-10 inline-flex items-center gap-1 px-3.5 py-1 rounded-xl bg-white border border-[#D6D3D1] text-[#15803D] hover:bg-[#1C1917] hover:text-white hover:border-[#1C1917] disabled:opacity-45 disabled:pointer-events-none text-xs font-extrabold shadow-sm transition active:scale-[0.97] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    ADD
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
