import { ArrowRight, Check, Clock, Package, Receipt, RotateCcw, XCircle } from "lucide-react";
import type { OrderSummary } from "../api";

interface OrdersViewProps {
  orders: OrderSummary[];
  onCancelOrder: (orderId: number) => void;
  onBrowseChat: () => void;
  onReorder: (order: OrderSummary) => void;
}

const ORDER_STEPS = [
  { key: "PLACED", label: "Placed" },
  { key: "PREPARING", label: "Preparing" },
  { key: "OUT_FOR_DELIVERY", label: "Out for Delivery" },
  { key: "DELIVERED", label: "Delivered" },
];

function getStepIndex(status: string): number {
  const s = status.toUpperCase();
  if (s === "DELIVERED") return 3;
  if (s === "OUT_FOR_DELIVERY" || s === "DISPATCHED") return 2;
  if (s === "PREPARING" || s === "CONFIRMED") return 1;
  return 0;
}

export function OrdersView({
  orders,
  onCancelOrder,
  onBrowseChat,
  onReorder,
}: OrdersViewProps) {
  function formatTime(iso: string) {
    try {
      return new Date(iso).toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return iso;
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-[#1C1917] flex items-center gap-2.5">
            <Receipt className="w-6 h-6 text-[#0F766E]" />
            <span>Your Orders</span>
          </h2>
          <p className="text-sm text-[#57534E] mt-0.5">
            Track live delivery progress, reorder favorites, or review past receipts.
          </p>
        </div>
        <button
          type="button"
          onClick={onBrowseChat}
          className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#E7E5E4] text-[#1C1917] hover:bg-[#F4F3EF] text-xs font-bold transition active:scale-[0.98] cursor-pointer"
        >
          <span>Order more food</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-[20px] bg-white border border-[#E7E5E4] shadow-sm p-10 text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#F4F3EF] border border-[#E7E5E4] text-[#1C1917] flex items-center justify-center mb-4">
            <Package className="w-7 h-7" />
          </div>
          <h3 className="font-display text-lg font-bold text-[#1C1917]">No orders yet</h3>
          <p className="text-sm text-[#57534E] mt-1 max-w-sm mx-auto">
            Ready for something delicious? Chat with Cravora. to discover allergen-safe dishes near you.
          </p>
          <button
            type="button"
            onClick={onBrowseChat}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1C1917] hover:bg-[#292524] text-white text-sm font-bold transition active:scale-[0.98] shadow-sm cursor-pointer"
          >
            <span>Browse Restaurants in Chat</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => {
            const isCancelled = o.status.toUpperCase() === "CANCELLED";
            const isPlaced = o.status.toUpperCase() === "PLACED";
            const activeStep = getStepIndex(o.status);

            return (
              <article
                key={o.order_id}
                className="rounded-[20px] bg-white border border-[#E7E5E4] shadow-[0_4px_20px_rgba(28,25,23,0.04)] overflow-hidden transition hover:shadow-[0_8px_28px_rgba(28,25,23,0.07)]"
              >
                {/* Receipt Header */}
                <div className="px-5 py-4 bg-[#F8F7F4] border-b border-dashed border-[#D6D3D1] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="font-display font-extrabold text-[#1C1917] text-base tabular-nums">
                      Order #{o.order_id}
                    </span>
                    <span
                      className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                        isCancelled
                          ? "bg-[#FEE2E2] text-[#DC2626]"
                          : isPlaced
                          ? "bg-[#DCFCE7] text-[#15803D]"
                          : "bg-[#FEF3C7] text-[#B45309]"
                      }`}
                    >
                      {o.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="text-xs text-[#57534E] flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {formatTime(o.placed_at)}
                    </span>
                    <span className="font-display text-lg font-extrabold text-[#1C1917] tabular-nums">
                      ₹{o.total.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Order Status Stepper */}
                <div className="px-5 pt-4 pb-2">
                  {isCancelled ? (
                    <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-semibold text-[#DC2626]">
                      <XCircle className="w-4 h-4 shrink-0" />
                      <span>
                        Order cancelled{o.cancelled_at ? ` on ${formatTime(o.cancelled_at)}` : ""}.
                      </span>
                    </div>
                  ) : (
                    <div className="grid grid-cols-4 gap-2">
                      {ORDER_STEPS.map((st, idx) => {
                        const completed = idx <= activeStep;
                        const current = idx === activeStep;
                        return (
                          <div key={st.key} className="flex flex-col items-start gap-1.5">
                            <div className="w-full flex items-center gap-1.5">
                              <div
                                className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 transition ${
                                  completed
                                    ? "bg-[#15803D] text-white"
                                    : "bg-[#F4F3EF] text-[#A8A29E] border border-[#E7E5E4]"
                                } ${current ? "ring-4 ring-[#DCFCE7]" : ""}`}
                              >
                                {completed ? <Check className="w-3 h-3" /> : idx + 1}
                              </div>
                              <div
                                className={`h-1 flex-1 rounded-full ${
                                  idx < activeStep ? "bg-[#15803D]" : "bg-[#E7E5E4]"
                                }`}
                              />
                            </div>
                            <span
                              className={`text-[11px] font-semibold leading-tight ${
                                completed ? "text-[#15803D]" : "text-[#A8A29E]"
                              }`}
                            >
                              {st.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Itemized Dishes & Actions */}
                <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-t border-[#F4F3EF] mt-2">
                  <ul className="space-y-2 flex-1">
                    {o.items.map((it) => (
                      <li
                        key={`${o.order_id}-${it.dish_id}`}
                        className="flex items-center justify-between sm:justify-start gap-4 text-sm"
                      >
                        <span className="font-medium text-[#1C1917]">
                          <span className="inline-block min-w-[24px] font-bold text-[#0F766E] tabular-nums">
                            {it.quantity}×
                          </span>{" "}
                          {it.name}
                        </span>
                        <span className="text-xs text-[#57534E] tabular-nums">
                          ₹{(it.price * it.quantity).toFixed(2)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onReorder(o)}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E7E5E4] bg-[#F8F7F4] text-[#1C1917] hover:bg-[#1C1917] hover:text-white hover:border-[#1C1917] text-xs font-bold transition active:scale-[0.98] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reorder</span>
                    </button>

                    {o.can_cancel && (
                      <button
                        type="button"
                        onClick={() => onCancelOrder(o.order_id)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] text-[#DC2626] hover:bg-[#FEE2E2] text-xs font-bold transition active:scale-[0.98] cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Cancel Order</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
