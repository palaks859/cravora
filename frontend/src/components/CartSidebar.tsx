import {
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  Utensils,
  XCircle,
} from "lucide-react";
import type { Cart, Profile, TrustReceipt } from "../api";

interface CartSidebarProps {
  cart: Cart | null;
  profile: Profile | null;
  preview: {
    confirmation_id: string;
    expires_at: string;
    trust_receipt: TrustReceipt;
  } | null;
  secondConfirm: boolean;
  setSecondConfirm: (v: boolean) => void;
  onClearCart: () => void;
  onPreviewOrder: () => void;
  onPlaceOrder: () => void;
  onCancelPreview?: () => void;
  onQuickAddPrompt?: (text: string) => void;
}

const EMPTY_BAG_SUGGESTIONS = [
  "Top veg restaurants near me",
  "Show Jain-friendly dishes",
  "Build a meal under ₹400",
];

export function CartSidebar({
  cart,
  profile,
  preview,
  secondConfirm,
  setSecondConfirm,
  onClearCart,
  onPreviewOrder,
  onPlaceOrder,
  onCancelPreview,
  onQuickAddPrompt,
}: CartSidebarProps) {
  const budgetLimit = profile?.budget || 2000;
  const cartTotal = cart?.total ?? 0;
  const budgetPct = budgetLimit > 0 ? Math.min(100, Math.round((cartTotal / budgetLimit) * 100)) : 0;
  const isOverBudget = cartTotal > budgetLimit;
  const isNearBudget = !isOverBudget && budgetPct >= 80;
  const remaining = budgetLimit - cartTotal;
  const overAmount = cartTotal - budgetLimit;
  const requiresHighValueConfirm =
    cartTotal > 2000 || Boolean(cart?.trust_receipt?.high_value_requires_second_confirm);
  const itemCount = cart?.items.reduce((sum, i) => sum + i.quantity, 0) ?? 0;

  return (
    <div className="rounded-[20px] bg-white border border-[#E7E5E4] shadow-[0_8px_30px_rgba(28,25,23,0.05)] overflow-hidden flex flex-col">
      {/* Culinary Header */}
      <div className="px-5 py-3.5 border-b border-[#F4F3EF] flex items-center justify-between bg-[#F8F7F4]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#1C1917] text-white flex items-center justify-center">
            <ShoppingBag className="w-4 h-4 text-[#34D399]" />
          </div>
          <div>
            <h2 className="font-display font-bold text-[#1C1917] text-sm leading-tight">
              Your Order Bag
            </h2>
            <p className="text-[11px] text-[#57534E] tabular-nums">
              {itemCount > 0 ? `${itemCount} item${itemCount > 1 ? "s" : ""} ready` : "Empty bag"}
            </p>
          </div>
        </div>

        {cart && cart.items.length > 0 && (
          <button
            type="button"
            onClick={onClearCart}
            className="text-xs font-semibold text-[#DC2626] hover:bg-[#FEF2F2] px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition active:scale-[0.97] cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </button>
        )}
      </div>

      {/* Safety-check summary row */}
      <div className="px-5 py-2 bg-[#F0FDF4]/70 border-b border-[#E7E5E4] flex items-center justify-between text-[11px]">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#15803D]">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{profile?.diet?.toUpperCase() || "VEG"} guardrails active</span>
        </span>
        <span className="text-[#57534E] tabular-nums font-medium">
          Limit ₹{budgetLimit.toLocaleString("en-IN")}
        </span>
      </div>

      {/* Body */}
      <div className="p-5 space-y-4">
        {!cart || cart.items.length === 0 ? (
          <div className="py-5 text-center space-y-4">
            <div className="w-11 h-11 mx-auto rounded-2xl bg-[#F4F3EF] border border-[#E7E5E4] flex items-center justify-center text-[#57534E]">
              <Utensils className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#1C1917]">Your bag is empty</p>
              <p className="text-xs text-[#57534E] mt-1 max-w-[230px] mx-auto leading-relaxed">
                Pick a food bubble in chat or try a quick suggestion below.
              </p>
            </div>
            {onQuickAddPrompt && (
              <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                {EMPTY_BAG_SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => onQuickAddPrompt(s)}
                    className="px-3 py-1.5 rounded-full bg-[#F8F7F4] border border-[#E7E5E4] hover:border-[#1C1917]/35 hover:bg-[#F4F3EF] text-[11px] font-semibold text-[#1C1917] transition cursor-pointer"
                  >
                    + {s}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Restaurant Banner */}
            {cart.restaurant && (
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E4]">
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wider font-bold text-[#57534E]">
                    Ordering from
                  </p>
                  <p className="text-sm font-bold text-[#1C1917] truncate">{cart.restaurant.name}</p>
                </div>
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                    cart.restaurant.is_open
                      ? "bg-[#DCFCE7] text-[#15803D]"
                      : "bg-[#FEE2E2] text-[#DC2626]"
                  }`}
                >
                  {cart.restaurant.is_open ? "Open" : "Closed"}
                </span>
              </div>
            )}

            {/* Itemized List */}
            <ul className="divide-y divide-[#F4F3EF]">
              {cart.items.map((item) => (
                <li key={item.dish_id} className="py-2.5 first:pt-0.5 last:pb-0.5 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span
                      title={item.jain ? "Jain" : item.veg ? "Veg" : "Non-Veg"}
                      className={`mt-1 w-3.5 h-3.5 rounded-[4px] border-[1.5px] flex items-center justify-center shrink-0 ${
                        item.veg ? "border-[#15803D]" : "border-[#DC2626]"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          item.veg ? "bg-[#15803D]" : "bg-[#DC2626]"
                        }`}
                      />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1C1917] leading-snug">
                        {item.name}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                        <span className="text-xs text-[#57534E] tabular-nums">
                          ₹{item.price.toFixed(0)} × {item.quantity}
                        </span>
                        {item.jain && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#DCFCE7] text-[#15803D]">
                            Jain
                          </span>
                        )}
                        {item.allergens &&
                          item.allergens.length > 0 &&
                          item.allergens.map((alg) => (
                            <span
                              key={alg}
                              className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#FEF3C7] text-[#B45309]"
                            >
                              {alg}
                            </span>
                          ))}
                      </div>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-[#1C1917] tabular-nums shrink-0">
                    ₹{item.subtotal.toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>

            {/* Smart Budget Remaining Meter */}
            <div className="rounded-xl bg-[#F8F7F4] border border-[#E7E5E4] p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#57534E]">Smart Budget Meter</span>
                <span
                  className={`font-bold tabular-nums ${
                    isOverBudget
                      ? "text-[#DC2626]"
                      : isNearBudget
                      ? "text-[#D97706]"
                      : "text-[#15803D]"
                  }`}
                >
                  ₹{cartTotal.toFixed(0)} / ₹{budgetLimit.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#E7E5E4] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isOverBudget
                      ? "bg-[#DC2626]"
                      : isNearBudget
                      ? "bg-[#D97706]"
                      : "bg-[#15803D]"
                  }`}
                  style={{ width: `${budgetPct}%` }}
                />
              </div>
              {isOverBudget ? (
                <p className="text-[11px] font-semibold text-[#DC2626] flex items-start gap-1.5 leading-snug tabular-nums">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>
                    ₹{overAmount.toFixed(0)} over limit
                    {requiresHighValueConfirm ? " — second confirmation required" : ""}
                  </span>
                </p>
              ) : (
                <p
                  className={`text-[11px] font-semibold flex items-center gap-1.5 tabular-nums ${
                    isNearBudget ? "text-[#D97706]" : "text-[#15803D]"
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    ₹{remaining.toFixed(0)} left within your ₹{budgetLimit.toLocaleString("en-IN")}{" "}
                    limit
                  </span>
                </p>
              )}
            </div>

            {/* Total Row */}
            <div className="flex items-center justify-between pt-2 border-t border-[#E7E5E4]">
              <span className="text-sm font-semibold text-[#57534E]">Order Total</span>
              <span className="font-display text-xl font-extrabold text-[#1C1917] tabular-nums">
                ₹{cart.total.toFixed(2)}
              </span>
            </div>

            {/* Trust Receipt */}
            {cart.trust_receipt && (
              <div
                className={`rounded-2xl border p-3.5 space-y-2 ${
                  cart.trust_receipt.safe_to_order
                    ? "bg-[#F0FDF4] border-[#BBF7D0]"
                    : "bg-[#FEF2F2] border-[#FECACA]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold flex items-center gap-1.5 text-[#1C1917]">
                    {cart.trust_receipt.safe_to_order ? (
                      <ShieldCheck className="w-4 h-4 text-[#15803D]" />
                    ) : (
                      <ShieldAlert className="w-4 h-4 text-[#DC2626]" />
                    )}
                    <span>Trust Receipt</span>
                  </div>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      cart.trust_receipt.safe_to_order
                        ? "bg-[#15803D] text-white"
                        : "bg-[#DC2626] text-white"
                    }`}
                  >
                    {cart.trust_receipt.safe_to_order ? "Verified" : "Action Needed"}
                  </span>
                </div>

                <div className="space-y-1.5">
                  {cart.trust_receipt.checks.map((chk, i) => (
                    <div key={i} className="text-xs flex items-start gap-2">
                      {chk.passed ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] mt-0.5 shrink-0" />
                      ) : chk.severity === "warn" ? (
                        <AlertTriangle className="w-3.5 h-3.5 text-[#D97706] mt-0.5 shrink-0" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-[#DC2626] mt-0.5 shrink-0" />
                      )}
                      <span className="text-[#1C1917] leading-snug">{chk.reason}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Preview / Place Order Actions */}
            {!preview ? (
              <button
                type="button"
                onClick={onPreviewOrder}
                className="w-full py-3 px-4 rounded-xl bg-[#1C1917] hover:bg-[#292524] text-white text-sm font-bold transition active:scale-[0.98] shadow-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#34D399]" />
                <span>Preview Order &amp; Verify</span>
              </button>
            ) : (
              <div className="rounded-2xl bg-[#F8F7F4] border-2 border-[#1C1917]/20 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#1C1917] uppercase tracking-wider">
                    Approval Ready
                  </span>
                  <span className="text-[11px] font-mono bg-white px-2 py-0.5 rounded-md border border-[#E7E5E4] text-[#1C1917]">
                    #{preview.confirmation_id.slice(0, 10)}
                  </span>
                </div>

                {preview.trust_receipt.high_value_requires_second_confirm && (
                  <label className="flex items-start gap-2.5 text-xs text-[#991B1B] bg-[#FEF2F2] p-3 rounded-xl border border-[#FECACA] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={secondConfirm}
                      onChange={(e) => setSecondConfirm(e.target.checked)}
                      className="mt-0.5 accent-[#DC2626] rounded"
                    />
                    <span className="font-semibold leading-snug">
                      High-value guardrail (&gt; ₹2,000): I explicitly confirm placing this order for ₹
                      {cart.total.toFixed(2)}.
                    </span>
                  </label>
                )}

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={onPlaceOrder}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-bold transition active:scale-[0.98] shadow-sm cursor-pointer"
                  >
                    Approve &amp; Place Order
                  </button>
                  {onCancelPreview && (
                    <button
                      type="button"
                      onClick={onCancelPreview}
                      className="px-3 py-2.5 rounded-xl bg-white border border-[#D6D3D1] text-[#57534E] hover:text-[#1C1917] text-xs font-semibold transition cursor-pointer"
                    >
                      Back
                    </button>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
