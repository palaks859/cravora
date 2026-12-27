import { LogOut, MapPin, MessageSquare, Package, ShoppingBag, User } from "lucide-react";
import type { Profile } from "../api";
import { BrandMark } from "./BrandMark";

export type AppTab = "chat" | "orders" | "profile";

interface NavbarProps {
  profile: Profile | null;
  tab: AppTab;
  setTab: (t: AppTab) => void;
  onLogout: () => void;
  cartCount: number;
  ordersCount: number;
  onOpenMobileCart?: () => void;
}

const DIET_BADGE: Record<string, string> = {
  veg: "VEG",
  jain: "JAIN",
  eggetarian: "EGG",
  nonveg: "NON-VEG",
};

export function Navbar({
  profile,
  tab,
  setTab,
  onLogout,
  cartCount,
  ordersCount,
  onOpenMobileCart,
}: NavbarProps) {
  const tabs: { id: AppTab; label: string; icon: typeof MessageSquare; badge?: number }[] = [
    { id: "chat", label: "Chat", icon: MessageSquare },
    { id: "orders", label: "Orders", icon: Package, badge: ordersCount > 0 ? ordersCount : undefined },
    { id: "profile", label: "Profile", icon: User },
  ];

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E7E5E4] shadow-[0_1px_8px_rgba(28,25,23,0.03)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-4 min-w-0">
          <BrandMark
            size="md"
            subtitle="Dil se khao, dhyan hum rakhenge."
            subtitleClassName="hidden sm:block italic text-[11px] leading-tight text-stone-500 mt-0.5 truncate"
          />

          {profile && (
            <button
              type="button"
              onClick={() => setTab("profile")}
              title="Edit dietary & budget preferences"
              className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F8F7F4] border border-[#E7E5E4] hover:border-[#1C1917]/30 text-xs font-semibold text-[#1C1917] transition cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5 text-[#15803D]">
                <span className="w-2 h-2 rounded-full bg-[#15803D]" />
                {DIET_BADGE[profile.diet] || profile.diet.toUpperCase()}
              </span>
              <span className="text-[#D6D3D1]">•</span>
              <span className="tabular-nums text-[#1C1917]">₹{profile.budget.toLocaleString("en-IN")}</span>
              <span className="text-[#D6D3D1]">•</span>
              <span className="inline-flex items-center gap-1 text-[#57534E] font-medium max-w-[130px] truncate">
                <MapPin className="w-3 h-3 text-[#C2410C] shrink-0" />
                {profile.city}
              </span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <nav
            aria-label="Primary navigation"
            className="flex items-center bg-[#F4F3EF] p-1 rounded-full border border-[#E7E5E4]"
          >
            {tabs.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? "bg-[#1C1917] text-white shadow-sm"
                      : "text-[#57534E] hover:text-[#1C1917]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>{t.label}</span>
                  {t.badge !== undefined && (
                    <span
                      className={`ml-0.5 px-1.5 py-0.2 rounded-full text-[11px] tabular-nums font-bold ${
                        active ? "bg-white/20 text-white" : "bg-[#E7E5E4] text-[#1C1917]"
                      }`}
                    >
                      {t.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {tab === "chat" && onOpenMobileCart && (
            <button
              type="button"
              onClick={onOpenMobileCart}
              className="lg:hidden relative p-2 rounded-full bg-[#F8F7F4] border border-[#E7E5E4] text-[#1C1917] hover:bg-[#EFECE6] transition cursor-pointer"
              aria-label="Open order bag"
            >
              <ShoppingBag className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#0F766E] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onLogout}
            title="Log out"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full border border-[#E7E5E4] bg-white text-[#57534E] hover:text-[#DC2626] hover:border-[#FECACA] hover:bg-[#FEF2F2] text-xs sm:text-sm font-medium transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>

      {/* Mobile preference bar */}
      {profile && (
        <div className="md:hidden border-t border-[#F4F3EF] bg-[#F8F7F4] px-4 py-1.5 flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#15803D]">
            <span className="w-2 h-2 rounded-full bg-[#15803D]" />
            {DIET_BADGE[profile.diet] || profile.diet.toUpperCase()}
          </span>
          <span className="tabular-nums font-semibold text-[#1C1917]">
            Budget: ₹{profile.budget.toLocaleString("en-IN")}
          </span>
          <span className="inline-flex items-center gap-1 text-[#57534E] truncate max-w-[120px]">
            <MapPin className="w-3 h-3 text-[#C2410C]" />
            {profile.city}
          </span>
        </div>
      )}
    </header>
  );
}
