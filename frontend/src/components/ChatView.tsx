import { useEffect, useRef } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Send,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Wrench,
  X,
  XCircle,
} from "lucide-react";
import type { Cart, Profile, ToolTrace, TrustReceipt } from "../api";
import { CartSidebar } from "./CartSidebar";
import { FoodImage } from "./FoodImage";
import { MenuCardList, type DishResult } from "./MenuCardList";

export interface ChatMsg {
  role: "user" | "assistant";
  content: string;
  tool_trace?: ToolTrace[];
}

interface RestaurantResult {
  id?: number;
  name: string;
  city?: string;
  cuisine: string;
  rating: number;
  is_open?: boolean;
  eta_minutes: number;
  min_dish_price?: number;
}

interface ChatViewProps {
  profile: Profile | null;
  cart: Cart | null;
  messages: ChatMsg[];
  input: string;
  setInput: (v: string) => void;
  loadingChat: boolean;
  onSend: (e: React.FormEvent) => void;
  onQuickSend: (text: string) => void;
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
  onCancelPreview: () => void;
  mobileCartOpen: boolean;
  setMobileCartOpen: (open: boolean) => void;
}

const STORY_TILES = [
  { name: "Biryani", query: "biryani", prompt: "Find top biryani restaurants near me" },
  { name: "North Indian", query: "north indian paneer", prompt: "Find top North Indian restaurants near me" },
  { name: "Jain Thali", query: "jain thali", prompt: "Show Jain-friendly restaurants and dishes near me" },
  { name: "Chinese", query: "chinese noodles", prompt: "Find top Chinese restaurants near me" },
  { name: "Pizza", query: "pizza", prompt: "Find top Pizza restaurants near me" },
  { name: "South Indian", query: "south indian dosa", prompt: "Find top South Indian restaurants near me" },
  { name: "Mexican", query: "mexican taco", prompt: "Find top Mexican restaurants near me" },
  { name: "Desserts", query: "dessert sweet", prompt: "Find desserts and sweets near me" },
  { name: "Under ₹250", query: "salad bowl under", prompt: "Find dishes and meals under ₹250 near me" },
];

/**
 * Fallback parser for numbered restaurant lines in plain-text assistant replies,
 * e.g. `1. Spice Hub #61 (North Indian) – Rating: 4.9, ETA: ~17 mins`
 */
function parseRestaurantsFromText(text: string): {
  restaurants: RestaurantResult[];
  cleanedLines: string[];
} {
  const lines = text.split("\n");
  const restaurants: RestaurantResult[] = [];
  const cleanedLines: string[] = [];

  const lineRegex =
    /^\s*\d+[.)]\s+\*{0,2}([^(*\n]+?)\*{0,2}\s*\(([^)]+)\)\s*[–—\-:,]*\s*(?:Rating:\s*([\d.]+))?[^0-9]*(?:ETA:\s*~?(\d+)\s*(?:min|mins|minutes)?)?(?:.*?(?:₹|Rs\.?)\s*(\d+))?/i;

  for (const line of lines) {
    const match = line.match(lineRegex);
    if (match && (match[3] || match[4] || /rating|eta/i.test(line))) {
      restaurants.push({
        name: match[1].trim(),
        cuisine: match[2].trim(),
        rating: match[3] ? parseFloat(match[3]) : 4.5,
        eta_minutes: match[4] ? parseInt(match[4], 10) : 25,
        min_dish_price: match[5] ? parseInt(match[5], 10) : undefined,
        is_open: true,
      });
    } else {
      cleanedLines.push(line);
    }
  }

  return { restaurants, cleanedLines };
}

function renderInlineBold(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-bold text-[#1C1917]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function FormattedReply({ text }: { text: string }) {
  const lines = text.split("\n");
  const hasNonEmpty = lines.some((l) => l.trim().length > 0);
  if (!hasNonEmpty) return null;

  return (
    <div className="space-y-1.5 text-sm leading-relaxed text-[#1C1917]">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;
        if (/^[-•*]\s+/.test(trimmed)) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0F766E] mt-2 shrink-0" />
              <span>{renderInlineBold(trimmed.replace(/^[-•*]\s+/, ""))}</span>
            </div>
          );
        }
        return <p key={idx}>{renderInlineBold(line)}</p>;
      })}
    </div>
  );
}

function GenieAvatar() {
  return (
    <div
      className="w-7 h-7 rounded-full bg-[#1C1917] text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5"
      aria-hidden="true"
      title="Cravora."
    >
      <Sparkles className="w-3.5 h-3.5 text-[#34D399]" />
    </div>
  );
}

function TrustReceiptCallout({
  receipt,
  blockedMessage,
  requiresApproval,
  onQuickConfirm,
}: {
  receipt?: TrustReceipt;
  blockedMessage?: string;
  requiresApproval?: boolean;
  onQuickConfirm?: () => void;
}) {
  if (blockedMessage) {
    return (
      <div
        className={`rounded-2xl border p-3.5 space-y-2 ${
          requiresApproval
            ? "bg-[#FEF2F2] border-[#FCA5A5]"
            : "bg-[#FFFBEB] border-[#FCD34D]"
        }`}
      >
        <div className="flex items-start gap-2.5">
          <ShieldAlert
            className={`w-4 h-4 mt-0.5 shrink-0 ${
              requiresApproval ? "text-[#DC2626]" : "text-[#D97706]"
            }`}
          />
          <div className="space-y-1 flex-1">
            <p className="text-xs font-bold uppercase tracking-wider text-[#1C1917]">
              {requiresApproval ? "Confirmation Gate" : "Safety Guardrail"}
            </p>
            <p className="text-xs text-[#1C1917] leading-snug">{blockedMessage}</p>
          </div>
        </div>
        {requiresApproval && onQuickConfirm && (
          <button
            type="button"
            onClick={onQuickConfirm}
            className="w-full py-2 px-3 rounded-xl bg-[#1C1917] hover:bg-[#292524] text-white text-xs font-bold transition active:scale-[0.98] cursor-pointer"
          >
            Yes, Confirm &amp; Place Order
          </button>
        )}
      </div>
    );
  }

  if (!receipt) return null;

  const hasWarn = receipt.checks.some((c) => !c.passed && c.severity === "warn");
  const isHighValue = receipt.high_value_requires_second_confirm;

  const cardStyle =
    !receipt.safe_to_order || isHighValue
      ? "bg-[#FEF2F2] border-[#FCA5A5]"
      : hasWarn
      ? "bg-[#FFFBEB] border-[#FCD34D]"
      : "bg-[#F0FDF4] border-[#86EFAC]";

  return (
    <div className={`rounded-2xl border p-4 space-y-2.5 ${cardStyle}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {receipt.safe_to_order && !isHighValue ? (
            <ShieldCheck className="w-4 h-4 text-[#15803D]" />
          ) : hasWarn && receipt.safe_to_order && !isHighValue ? (
            <AlertTriangle className="w-4 h-4 text-[#D97706]" />
          ) : (
            <ShieldAlert className="w-4 h-4 text-[#DC2626]" />
          )}
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#1C1917]">
            Trust Receipt
          </span>
        </div>
        <span className="text-xs font-bold tabular-nums text-[#1C1917]">
          Total: ₹{receipt.total.toFixed(2)}
        </span>
      </div>

      <div className="space-y-1.5">
        {receipt.checks.map((chk, idx) => (
          <div key={idx} className="flex items-start gap-2 text-xs">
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

      {isHighValue && (
        <div className="pt-2 border-t border-[#FECACA] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <p className="text-xs font-bold text-[#991B1B]">
            High-value order (&gt; ₹2,000) requires explicit second confirmation.
          </p>
          {onQuickConfirm && (
            <button
              type="button"
              onClick={onQuickConfirm}
              className="px-3.5 py-1.5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold transition active:scale-[0.98] shrink-0 cursor-pointer"
            >
              Confirm &gt; ₹2,000 Order
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function ChatView({
  profile,
  cart,
  messages,
  input,
  setInput,
  loadingChat,
  onSend,
  onQuickSend,
  preview,
  secondConfirm,
  setSecondConfirm,
  onClearCart,
  onPreviewOrder,
  onPlaceOrder,
  onCancelPreview,
  mobileCartOpen,
  setMobileCartOpen,
}: ChatViewProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const city = profile?.city || "Bengaluru";
  const cartCount = cart?.items.reduce((sum, i) => sum + i.quantity, 0) ?? 0;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loadingChat]);

  const quickChips = [
    `Top veg in ${city}`,
    "Show Jain options",
    "Meals under ₹500",
    "Preview my order",
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left/Main Food Assistant Column — fixed viewport height so composer is never clipped */}
      <section className="lg:col-span-8 flex flex-col h-[calc(100vh-80px)] min-h-[500px] rounded-[20px] bg-white border border-[#E7E5E4] shadow-[0_8px_30px_rgba(28,25,23,0.04)] overflow-hidden">
        {/* Always-Visible Circular "What's on your mind?" Food Story Strip */}
        <div className="px-4 sm:px-5 pt-3 pb-2.5 border-b border-[#F4F3EF] bg-white shrink-0">
          <div className="flex items-center justify-between mb-2">
            <span className="font-display text-xs font-extrabold tracking-tight text-[#1C1917]">
              What&apos;s on your mind?
            </span>
            <span className="text-[11px] font-medium text-[#57534E]">
              Tap to explore in {city}
            </span>
          </div>
          <div className="flex items-center gap-3.5 overflow-x-auto no-scrollbar pb-0.5">
            {STORY_TILES.map((item) => (
              <button
                key={item.name}
                type="button"
                disabled={loadingChat}
                onClick={() => onQuickSend(item.prompt)}
                className="group flex flex-col items-center shrink-0 cursor-pointer disabled:opacity-50"
              >
                <div className="w-16 h-16 sm:w-[68px] sm:h-[68px] rounded-full p-0.5 ring-1 ring-[#E7E5E4] group-hover:ring-2 group-hover:ring-[#0F766E] transition-all">
                  <FoodImage
                    query={item.query}
                    alt={item.name}
                    className="w-full h-full rounded-full"
                    imgClassName="group-hover:scale-108 transition-transform duration-300"
                    iconSize="sm"
                  />
                </div>
                <span className="mt-1.5 text-[11px] font-semibold text-[#1C1917] group-hover:text-[#0F766E] transition whitespace-nowrap">
                  {item.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Internal Scrollable Chat Feed */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto sc-scroll p-4 sm:p-5 space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto py-4">
              <div className="w-12 h-12 rounded-2xl bg-[#F4F3EF] border border-[#E7E5E4] flex items-center justify-center mb-3.5">
                <Sparkles className="w-5 h-5 text-[#0F766E]" />
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#1C1917]">
                What are you craving tonight?
              </h2>
              <p className="text-xs font-medium italic text-[#0F766E] mt-1">
                Dil se khao, dhyan hum rakhenge.
              </p>
              <p className="text-sm text-[#57534E] mt-2 leading-relaxed">
                Pick a food bubble above or ask Cravora. for menus in{" "}
                <span className="font-semibold text-[#1C1917]">{city}</span>. Every dish is verified
                against your{" "}
                <span className="font-semibold text-[#15803D]">
                  {profile?.diet?.toUpperCase() || "VEG"}
                </span>{" "}
                profile and{" "}
                <span className="font-semibold text-[#1C1917] tabular-nums">
                  ₹{(profile?.budget || 2000).toLocaleString("en-IN")}
                </span>{" "}
                limit.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {[
                  `Find top veg restaurants in ${city}`,
                  "Build me a safe meal under ₹600",
                  "Show my cart",
                ].map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => onQuickSend(prompt)}
                    className="px-3.5 py-1.5 rounded-full bg-[#F8F7F4] border border-[#E7E5E4] hover:border-[#1C1917]/40 hover:bg-[#F4F3EF] text-xs font-semibold text-[#1C1917] transition cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m, idx) => {
              const isUser = m.role === "user";

              const toolRestaurants: RestaurantResult[] = [];
              const menuBlocks: { restaurantName?: string; dishes: DishResult[] }[] = [];
              const receipts: {
                receipt?: TrustReceipt;
                blockedMessage?: string;
                requiresApproval?: boolean;
              }[] = [];

              if (!isUser && m.tool_trace) {
                for (const t of m.tool_trace) {
                  if (t.tool === "search_restaurants" && Array.isArray(t.result?.results)) {
                    toolRestaurants.push(...(t.result.results as RestaurantResult[]));
                  }
                  if (t.tool === "get_menu" && Array.isArray(t.result?.dishes)) {
                    const rest = t.result.restaurant as { name?: string } | undefined;
                    menuBlocks.push({
                      restaurantName: rest?.name,
                      dishes: t.result.dishes as DishResult[],
                    });
                  }
                  if (t.result?.trust_receipt) {
                    receipts.push({ receipt: t.result.trust_receipt as TrustReceipt });
                  }
                  if (t.result?.blocked && typeof t.result?.message === "string") {
                    receipts.push({
                      blockedMessage: t.result.message,
                      requiresApproval: Boolean(t.result.requires_approval),
                    });
                  }
                }
              }

              // Fallback plain-text parser when tool_trace doesn't already provide restaurant cards
              const parsedFallback =
                !isUser && toolRestaurants.length === 0
                  ? parseRestaurantsFromText(m.content)
                  : { restaurants: [], cleanedLines: [m.content] };

              const restaurants =
                toolRestaurants.length > 0 ? toolRestaurants : parsedFallback.restaurants;
              const displayContent =
                toolRestaurants.length === 0 && parsedFallback.restaurants.length > 0
                  ? parsedFallback.cleanedLines.join("\n")
                  : m.content;

              if (isUser) {
                return (
                  <div key={idx} className="flex justify-end">
                    <div className="max-w-[82%] rounded-full px-4 py-2 bg-[#1C1917] text-white text-sm font-medium shadow-xs">
                      <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
                    </div>
                  </div>
                );
              }

              return (
                <div key={idx} className="flex items-start gap-2.5">
                  <GenieAvatar />
                  <div className="flex-1 min-w-0 space-y-2.5">
                    {displayContent.trim().length > 0 && (
                      <div className="max-w-[92%] rounded-2xl rounded-tl-md bg-[#F4F3EF] px-4 py-3 text-[#1C1917]">
                        <FormattedReply text={displayContent} />
                      </div>
                    )}

                    {/* Horizontal Visual Restaurant Cards (from tool_trace OR plain-text fallback) */}
                    {restaurants.length > 0 && (
                      <div className="w-full max-w-[96%] grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {restaurants.slice(0, 6).map((r, rIdx) => (
                          <article
                            key={r.id ?? `${r.name}-${rIdx}`}
                            className="group rounded-2xl bg-white border border-[#E7E5E4] p-3 shadow-[0_2px_10px_rgba(28,25,23,0.03)] hover:shadow-[0_8px_24px_rgba(28,25,23,0.07)] hover:border-[#1C1917]/25 transition-all flex items-center gap-3.5"
                          >
                            <FoodImage
                              query={`${r.cuisine} ${r.name}`}
                              alt={r.name}
                              className="w-16 h-16 rounded-full border border-[#E7E5E4] shrink-0"
                              imgClassName="group-hover:scale-108 transition-transform duration-300"
                              iconSize="sm"
                            />

                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex items-start justify-between gap-2">
                                <h4 className="font-display font-bold text-sm text-[#1C1917] leading-snug truncate">
                                  {r.name}
                                </h4>
                                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#15803D] text-white text-[11px] font-bold shrink-0 tabular-nums">
                                  <Star className="w-2.5 h-2.5 fill-white" />
                                  {r.rating.toFixed(1)}
                                </span>
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#57534E]">
                                <span className="px-2 py-0.5 rounded-full bg-[#F4F3EF] text-[#1C1917] font-semibold">
                                  {r.cuisine}
                                </span>
                                <span className="inline-flex items-center gap-1 tabular-nums">
                                  <Clock className="w-3 h-3 text-[#C2410C]" />
                                  {r.eta_minutes} mins
                                </span>
                                {r.min_dish_price && (
                                  <span className="tabular-nums">• From ₹{r.min_dish_price}</span>
                                )}
                              </div>

                              <div className="pt-0.5">
                                <button
                                  type="button"
                                  onClick={() => onQuickSend(`Show menu for ${r.name}`)}
                                  className="inline-flex items-center gap-1 text-xs font-bold text-[#0F766E] hover:text-[#1C1917] transition cursor-pointer"
                                >
                                  <span>View Menu</span>
                                  <ArrowRight className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </article>
                        ))}
                      </div>
                    )}

                    {/* Rich Menu Card Lists */}
                    {menuBlocks.map((block, bIdx) => (
                      <MenuCardList
                        key={bIdx}
                        restaurantName={block.restaurantName}
                        dishes={block.dishes}
                        profile={profile}
                        onAddDish={(dish) =>
                          onQuickSend(`Add 1 ${dish.name} (dish_id ${dish.id}) to my cart`)
                        }
                      />
                    ))}

                    {/* Trust Receipt / Guardrail Callouts */}
                    {receipts.length > 0 && (
                      <div className="w-full max-w-[94%] space-y-2">
                        {receipts.map((r, rIdx) => (
                          <TrustReceiptCallout
                            key={rIdx}
                            receipt={r.receipt}
                            blockedMessage={r.blockedMessage}
                            requiresApproval={r.requiresApproval}
                            onQuickConfirm={() => onQuickSend("Yes, confirm and place the order")}
                          />
                        ))}
                      </div>
                    )}

                    {/* Collapsible Developer Tool Trace */}
                    {m.tool_trace && m.tool_trace.length > 0 && (
                      <details className="max-w-[90%] text-xs text-[#57534E]">
                        <summary className="cursor-pointer inline-flex items-center gap-1.5 hover:text-[#1C1917] font-medium select-none">
                          <Wrench className="w-3 h-3" />
                          <span>
                            {m.tool_trace.length} safety &amp; menu check
                            {m.tool_trace.length > 1 ? "s" : ""}
                          </span>
                        </summary>
                        <pre className="mt-1.5 p-3 rounded-xl bg-[#1C1917] text-[#F8F7F4] overflow-x-auto text-[11px] leading-relaxed">
                          {JSON.stringify(m.tool_trace, null, 2)}
                        </pre>
                      </details>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {loadingChat && (
            <div className="flex items-start gap-2.5">
              <GenieAvatar />
              <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-[#F4F3EF] text-xs font-semibold text-[#57534E]">
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0F766E] animate-dot-1" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0F766E] animate-dot-2" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0F766E] animate-dot-3" />
                </span>
                <span>Finding best matches…</span>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Bottom Composer — always visible */}
        <div className="border-t border-[#E7E5E4] bg-white px-3.5 py-2.5 sm:px-4 sm:py-3 space-y-2 shrink-0">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {quickChips.map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={loadingChat}
                onClick={() => onQuickSend(chip)}
                className="px-3 py-1 rounded-full bg-[#F8F7F4] border border-[#E7E5E4] hover:border-[#1C1917]/35 hover:bg-[#F4F3EF] text-[11px] font-semibold text-[#57534E] hover:text-[#1C1917] whitespace-nowrap transition cursor-pointer disabled:opacity-50"
              >
                {chip}
              </button>
            ))}
          </div>

          <form onSubmit={onSend} className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Cravora. for dishes, restaurants, or checkout…"
              className="flex-1 px-4 py-2.5 rounded-xl border border-[#D6D3D1] bg-[#F8F7F4] focus:bg-white text-[#1C1917] placeholder:text-[#A8A29E] text-sm focus:outline-none focus:ring-2 focus:ring-[#1C1917]/15 focus:border-[#1C1917] transition"
            />
            <button
              type="submit"
              disabled={loadingChat || !input.trim()}
              className="px-4 sm:px-5 py-2.5 rounded-xl bg-[#1C1917] hover:bg-[#292524] disabled:opacity-45 text-white flex items-center gap-1.5 text-sm font-bold transition active:scale-[0.98] shadow-xs cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      </section>

      {/* Right Sticky Cart Column (Desktop) */}
      <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-20">
        <CartSidebar
          cart={cart}
          profile={profile}
          preview={preview}
          secondConfirm={secondConfirm}
          setSecondConfirm={setSecondConfirm}
          onClearCart={onClearCart}
          onPreviewOrder={onPreviewOrder}
          onPlaceOrder={onPlaceOrder}
          onCancelPreview={onCancelPreview}
          onQuickAddPrompt={onQuickSend}
        />
      </aside>

      {/* Swiggy-Style Floating Cart Bar on Mobile / Narrow Screens */}
      {cart && cartCount > 0 && !mobileCartOpen && (
        <div className="fixed bottom-4 inset-x-4 z-40 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileCartOpen(true)}
            className="w-full max-w-md mx-auto flex items-center justify-between px-4 py-3.5 rounded-2xl bg-[#15803D] hover:bg-[#166534] text-white shadow-[0_12px_30px_rgba(21,128,61,0.35)] transition active:scale-[0.98] cursor-pointer"
          >
            <div className="flex items-center gap-2.5 text-left">
              <div className="p-1.5 rounded-lg bg-white/15">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold tabular-nums">
                  {cartCount} {cartCount === 1 ? "item" : "items"} | ₹{cart.total.toFixed(0)}
                </p>
                {cart.restaurant && (
                  <p className="text-[11px] text-white/85 truncate max-w-[160px]">
                    {cart.restaurant.name}
                  </p>
                )}
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-extrabold">
              View Bag
              <ArrowRight className="w-4 h-4" />
            </span>
          </button>
        </div>
      )}

      {/* Mobile Collapsible Cart Drawer */}
      {mobileCartOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex items-end sm:items-center justify-center bg-[#1C1917]/45 backdrop-blur-xs p-0 sm:p-4 transition-opacity">
          <div className="w-full sm:max-w-md max-h-[88vh] overflow-y-auto rounded-t-[24px] sm:rounded-[24px] bg-[#F8F7F4] p-4 shadow-2xl">
            <div className="flex items-center justify-between mb-3 px-1">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#57534E]">
                <ShoppingBag className="w-3.5 h-3.5 text-[#0F766E]" />
                Order Summary
              </span>
              <button
                type="button"
                onClick={() => setMobileCartOpen(false)}
                className="p-1.5 rounded-full bg-white border border-[#E7E5E4] text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                aria-label="Close order bag"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <CartSidebar
              cart={cart}
              profile={profile}
              preview={preview}
              secondConfirm={secondConfirm}
              setSecondConfirm={setSecondConfirm}
              onClearCart={onClearCart}
              onPreviewOrder={onPreviewOrder}
              onPlaceOrder={onPlaceOrder}
              onCancelPreview={onCancelPreview}
              onQuickAddPrompt={onQuickSend}
            />
          </div>
        </div>
      )}
    </div>
  );
}
