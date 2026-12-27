import { ShieldCheck, Sparkles, Wallet, AlertTriangle, ArrowRight } from "lucide-react";
import type { DietType } from "../api";
import { BrandMark } from "./BrandMark";

interface AuthScreenProps {
  authMode: "login" | "signup";
  setAuthMode: (mode: "login" | "signup") => void;
  email: string;
  setEmail: (v: string) => void;
  password: string;
  setPassword: (v: string) => void;
  diet: DietType;
  setDiet: (v: DietType) => void;
  allergensInput: string;
  setAllergensInput: (v: string) => void;
  budget: number;
  setBudget: (v: number) => void;
  city: string;
  setCity: (v: string) => void;
  authError: string;
  onSubmit: (e: React.FormEvent) => void;
}

const DIET_OPTIONS: { value: DietType; label: string }[] = [
  { value: "veg", label: "Veg" },
  { value: "jain", label: "Jain" },
  { value: "eggetarian", label: "Eggetarian" },
  { value: "nonveg", label: "Non-veg" },
];

export function AuthScreen({
  authMode,
  setAuthMode,
  email,
  setEmail,
  password,
  setPassword,
  diet,
  setDiet,
  allergensInput,
  setAllergensInput,
  budget,
  setBudget,
  city,
  setCity,
  authError,
  onSubmit,
}: AuthScreenProps) {
  return (
    <div className="min-h-screen bg-[#F8F7F4] relative overflow-hidden flex items-center justify-center p-4 sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -right-32 w-96 h-96 rounded-full bg-[#0F766E]/8 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-[#C2410C]/8 blur-3xl"
      />

      <div className="relative w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 rounded-[24px] bg-white border border-[#E7E5E4] shadow-[0_20px_60px_rgba(28,25,23,0.08)] overflow-hidden">
        {/* Left Editorial Panel */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#F4F3EF] via-[#F8F7F4] to-white p-7 sm:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#E7E5E4]">
          <div>
            <BrandMark size="lg" subtitle="Dil se khao, dhyan hum rakhenge." />

            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1C1917] mt-8 leading-tight">
              Cravings matched.
              <span className="block text-[#0F766E]">Allergens &amp; budget protected.</span>
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#57534E] leading-relaxed">
              Order from top local kitchens with an AI meal concierge that checks every dish against your dietary rules before checkout.
            </p>
          </div>

          <div className="mt-8 space-y-3">
            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-[#E7E5E4] shadow-xs">
              <div className="p-2 rounded-xl bg-[#DCFCE7] text-[#15803D] shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#1C1917]">Allergen-safe checks</p>
                <p className="text-xs text-[#57534E] mt-0.5">
                  Server-enforced dietary &amp; allergen blocks on every dish.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-[#E7E5E4] shadow-xs">
              <div className="p-2 rounded-xl bg-[#FEF3C7] text-[#D97706] shrink-0">
                <Wallet className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#1C1917]">Smart budget guardrails</p>
                <p className="text-xs text-[#57534E] mt-0.5">
                  Live cart budget meter + extra confirmation above ₹2,000.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-[#E7E5E4] shadow-xs">
              <div className="p-2 rounded-xl bg-[#F4F3EF] text-[#1C1917] shrink-0">
                <Sparkles className="w-4 h-4 text-[#C2410C]" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#1C1917]">AI meal concierge</p>
                <p className="text-xs text-[#57534E] mt-0.5">
                  Discover menus, build meals, and preview Trust Receipts in chat.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Auth Form Panel */}
        <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center bg-white">
          <div className="max-w-md w-full mx-auto">
            <div className="flex gap-1.5 mb-7 bg-[#F4F3EF] p-1 rounded-full border border-[#E7E5E4]">
              <button
                type="button"
                onClick={() => setAuthMode("login")}
                className={`flex-1 py-2 text-sm font-semibold rounded-full transition cursor-pointer ${
                  authMode === "login"
                    ? "bg-[#1C1917] text-white shadow-sm"
                    : "text-[#57534E] hover:text-[#1C1917]"
                }`}
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => setAuthMode("signup")}
                className={`flex-1 py-2 text-sm font-semibold rounded-full transition cursor-pointer ${
                  authMode === "signup"
                    ? "bg-[#1C1917] text-white shadow-sm"
                    : "text-[#57534E] hover:text-[#1C1917]"
                }`}
              >
                Create account
              </button>
            </div>

            <div className="mb-6">
              <h2 className="font-display text-xl font-bold text-[#1C1917]">
                {authMode === "login" ? "Welcome back" : "Set up your dining profile"}
              </h2>
              <p className="text-sm text-[#57534E] mt-1">
                {authMode === "login"
                  ? "Sign in to continue ordering with Cravora."
                  : "Your diet, allergens, and budget stay protected on the server."}
              </p>
            </div>

            <form onSubmit={onSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">Email address</label>
                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#D6D3D1] bg-white text-[#1C1917] placeholder:text-[#A8A29E] text-sm focus:outline-none focus:ring-2 focus:ring-[#1C1917]/15 focus:border-[#1C1917] transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">Password</label>
                <input
                  type="password"
                  required
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#D6D3D1] bg-white text-[#1C1917] placeholder:text-[#A8A29E] text-sm focus:outline-none focus:ring-2 focus:ring-[#1C1917]/15 focus:border-[#1C1917] transition"
                />
              </div>

              {authMode === "signup" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">
                      Dietary preference
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {DIET_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setDiet(opt.value)}
                          className={`py-2 px-2.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                            diet === opt.value
                              ? "bg-[#DCFCE7] border-[#15803D] text-[#15803D]"
                              : "bg-white border-[#D6D3D1] text-[#57534E] hover:border-[#A8A29E]"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">
                        Order budget (₹)
                      </label>
                      <input
                        type="number"
                        min={50}
                        value={budget}
                        onChange={(e) => setBudget(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6D3D1] bg-white text-[#1C1917] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1C1917]/15 focus:border-[#1C1917]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">City</label>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Bengaluru"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6D3D1] bg-white text-[#1C1917] text-sm focus:outline-none focus:ring-2 focus:ring-[#1C1917]/15 focus:border-[#1C1917]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">
                      Allergens to block (comma-separated)
                    </label>
                    <input
                      type="text"
                      placeholder="peanuts, dairy, shellfish"
                      value={allergensInput}
                      onChange={(e) => setAllergensInput(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6D3D1] bg-white text-[#1C1917] placeholder:text-[#A8A29E] text-sm focus:outline-none focus:ring-2 focus:ring-[#1C1917]/15 focus:border-[#1C1917]"
                    />
                  </div>
                </>
              )}

              {authError && (
                <div className="flex items-start gap-2 text-sm text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-3.5 py-2.5">
                  <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-[#1C1917] hover:bg-[#292524] text-white font-semibold text-sm transition shadow-sm flex items-center justify-center gap-2 active:scale-[0.98] cursor-pointer"
              >
                <span>{authMode === "signup" ? "Create Cravora. Account" : "Sign in to Cravora."}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
