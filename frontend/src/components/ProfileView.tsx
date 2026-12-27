import { MapPin, ShieldCheck, Check, Wallet } from "lucide-react";
import type { DietType } from "../api";

interface ProfileViewProps {
  diet: DietType;
  setDiet: (d: DietType) => void;
  allergensInput: string;
  setAllergensInput: (v: string) => void;
  budget: number;
  setBudget: (v: number) => void;
  city: string;
  setCity: (v: string) => void;
  onSave: (e: React.FormEvent) => void;
}

const DIET_OPTIONS: { value: DietType; label: string; desc: string }[] = [
  { value: "veg", label: "Pure Veg", desc: "Plant-based & dairy" },
  { value: "jain", label: "Jain", desc: "No root veggies, no meat" },
  { value: "eggetarian", label: "Eggetarian", desc: "Veg + egg dishes" },
  { value: "nonveg", label: "Non-Veg", desc: "All cuisines allowed" },
];

const COMMON_ALLERGENS = ["peanuts", "dairy", "gluten", "soy", "tree nuts", "shellfish", "sesame"];

export function ProfileView({
  diet,
  setDiet,
  allergensInput,
  setAllergensInput,
  budget,
  setBudget,
  city,
  setCity,
  onSave,
}: ProfileViewProps) {
  const activeAllergens = allergensInput
    .split(",")
    .map((a) => a.trim().toLowerCase())
    .filter(Boolean);

  function toggleAllergen(alg: string) {
    const exists = activeAllergens.includes(alg);
    const next = exists ? activeAllergens.filter((a) => a !== alg) : [...activeAllergens, alg];
    setAllergensInput(next.join(", "));
  }

  return (
    <form onSubmit={onSave} className="max-w-2xl mx-auto space-y-6">
      <div className="rounded-[20px] bg-white border border-[#E7E5E4] shadow-[0_8px_30px_rgba(28,25,23,0.05)] p-6 sm:p-8 space-y-6">
        <div className="flex items-start gap-3 pb-5 border-b border-[#F4F3EF]">
          <div className="p-2.5 rounded-2xl bg-[#DCFCE7] text-[#15803D] shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display text-xl font-extrabold text-[#1C1917]">
              Safety &amp; Dining Profile
            </h2>
            <p className="text-sm text-[#57534E] mt-0.5">
              User-controlled guardrails. Cravora. cannot override your diet or allergen exclusions.
            </p>
          </div>
        </div>

        {/* Dietary Selector Pills */}
        <div>
          <label className="block text-sm font-bold text-[#1C1917] mb-2.5">Dietary Mode</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {DIET_OPTIONS.map((opt) => {
              const selected = diet === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setDiet(opt.value)}
                  className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                    selected
                      ? "bg-[#F0FDF4] border-[#15803D] ring-1 ring-[#15803D]"
                      : "bg-white border-[#E7E5E4] hover:border-[#D6D3D1]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-sm font-bold ${
                        selected ? "text-[#15803D]" : "text-[#1C1917]"
                      }`}
                    >
                      {opt.label}
                    </span>
                    {selected && <Check className="w-4 h-4 text-[#15803D]" />}
                  </div>
                  <p className="text-[11px] text-[#57534E] mt-1 leading-tight">{opt.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Budget Slider + Input */}
        <div className="rounded-2xl bg-[#F8F7F4] border border-[#E7E5E4] p-4 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Wallet className="w-4 h-4 text-[#C2410C]" />
              <label className="text-sm font-bold text-[#1C1917]">Per-Order Budget Limit</label>
            </div>
            <div className="flex items-center gap-1.5 bg-white border border-[#D6D3D1] rounded-xl px-3 py-1.5">
              <span className="text-sm font-bold text-[#57534E]">₹</span>
              <input
                type="number"
                min={100}
                max={10000}
                step={50}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-20 text-right font-bold text-sm text-[#1C1917] tabular-nums focus:outline-none"
              />
            </div>
          </div>
          <input
            type="range"
            min={200}
            max={5000}
            step={50}
            value={Math.min(5000, Math.max(200, budget || 500))}
            onChange={(e) => setBudget(Number(e.target.value))}
            className="w-full accent-[#1C1917] cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-[#57534E] tabular-nums">
            <span>₹200</span>
            <span>Orders above ₹2,000 require extra confirmation</span>
            <span>₹5,000+</span>
          </div>
        </div>

        {/* Allergen Exclusion Chips */}
        <div>
          <label className="block text-sm font-bold text-[#1C1917] mb-2">
            Allergen Exclusions
          </label>
          <div className="flex flex-wrap gap-2 mb-3">
            {COMMON_ALLERGENS.map((alg) => {
              const active = activeAllergens.includes(alg);
              return (
                <button
                  key={alg}
                  type="button"
                  onClick={() => toggleAllergen(alg)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize border transition cursor-pointer ${
                    active
                      ? "bg-[#FEF3C7] border-[#D97706] text-[#92400E]"
                      : "bg-white border-[#D6D3D1] text-[#57534E] hover:border-[#A8A29E]"
                  }`}
                >
                  {active ? "✓ " : "+ "}
                  {alg}
                </button>
              );
            })}
          </div>
          <input
            type="text"
            value={allergensInput}
            onChange={(e) => setAllergensInput(e.target.value)}
            placeholder="Add custom allergens, comma-separated (e.g. peanuts, dairy)"
            className="w-full px-4 py-2.5 rounded-xl border border-[#D6D3D1] bg-white text-[#1C1917] placeholder:text-[#A8A29E] text-sm focus:outline-none focus:ring-2 focus:ring-[#1C1917]/15 focus:border-[#1C1917]"
          />
        </div>

        {/* City */}
        <div>
          <label className="block text-sm font-bold text-[#1C1917] mb-1.5">Delivery City</label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-[#C2410C] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Bengaluru"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D6D3D1] bg-white text-[#1C1917] text-sm focus:outline-none focus:ring-2 focus:ring-[#1C1917]/15 focus:border-[#1C1917]"
            />
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#1C1917] hover:bg-[#292524] text-white text-sm font-bold transition active:scale-[0.98] shadow-sm cursor-pointer"
          >
            Save Safety Profile
          </button>
        </div>
      </div>
    </form>
  );
}
