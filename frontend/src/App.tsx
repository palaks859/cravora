import { useEffect, useState } from "react";
import {
  ShieldCheck,
  ShieldAlert,
  Send,
  ShoppingCart,
  Trash2,
  User as UserIcon,
  LogOut,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  Wrench,
  Package,
} from "lucide-react";
import {
  api,
  getToken,
  setToken,
  type Cart,
  type DietType,
  type OrderSummary,
  type Profile,
  type ToolTrace,
  type TrustReceipt,
} from "./api";

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
  tool_trace?: ToolTrace[];
}

export default function App() {
  const [token, setTok] = useState<string | null>(getToken());
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [diet, setDiet] = useState<DietType>("veg");
  const [allergensInput, setAllergensInput] = useState("peanuts");
  const [budget, setBudget] = useState(500);
  const [city, setCity] = useState("Bengaluru");
  const [authError, setAuthError] = useState("");

  const [tab, setTab] = useState<"chat" | "orders" | "profile">("chat");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [cart, setCart] = useState<Cart | null>(null);
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [loadingChat, setLoadingChat] = useState(false);

  const [preview, setPreview] = useState<{
    confirmation_id: string;
    expires_at: string;
    trust_receipt: TrustReceipt;
  } | null>(null);
  const [secondConfirm, setSecondConfirm] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function loadAll() {
    try {
      const [p, c, o, h] = await Promise.all([
        api.getProfile(),
        api.getCart(),
        api.listOrders(),
        api.chatHistory(),
      ]);
      setProfile(p);
      setCart(c);
      setOrders(o.orders);
      setMessages(
        h.messages.map((m) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        }))
      );
      setDiet(p.diet);
      setAllergensInput((p.allergens || []).join(", "));
      setBudget(p.budget);
      setCity(p.city);
    } catch {
      handleLogout();
    }
  }

  useEffect(() => {
    if (token) loadAll();
  }, [token]);

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    try {
      if (authMode === "signup") {
        const res = await api.signup({
          email,
          password,
          diet,
          allergens: allergensInput
            .split(",")
            .map((a) => a.trim().toLowerCase())
            .filter(Boolean),
          budget: Number(budget) || 500,
          city: city || "Bengaluru",
        });
        setToken(res.access_token);
        setTok(res.access_token);
      } else {
        const res = await api.login({ email, password });
        setToken(res.access_token);
        setTok(res.access_token);
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Authentication failed");
    }
  }

  function handleLogout() {
    setToken(null);
    setTok(null);
    setProfile(null);
    setCart(null);
    setOrders([]);
    setMessages([]);
    setPreview(null);
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loadingChat) return;
    setInput("");
    setStatusMsg(null);
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setLoadingChat(true);
    try {
      const res = await api.chat(text);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: res.reply, tool_trace: res.tool_trace },
      ]);
      setCart(res.cart);
      const o = await api.listOrders();
      setOrders(o.orders);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Error: ${err instanceof Error ? err.message : "Failed to reach Genie"}`,
        },
      ]);
    } finally {
      setLoadingChat(false);
    }
  }

  async function handlePreviewOrder() {
    setStatusMsg(null);
    try {
      const res = await api.previewOrder();
      setPreview(res);
      setSecondConfirm(false);
    } catch (err) {
      setStatusMsg({ type: "err", text: err instanceof Error ? err.message : "Preview failed" });
    }
  }

  async function handlePlaceOrder() {
    if (!preview) return;
    setStatusMsg(null);
    try {
      const order = await api.placeOrder(preview.confirmation_id, secondConfirm);
      setPreview(null);
      setSecondConfirm(false);
      setStatusMsg({
        type: "ok",
        text: `Order #${order.order_id} placed for ₹${order.total.toFixed(2)} (${order.status}).`,
      });
      const [c, o] = await Promise.all([api.getCart(), api.listOrders()]);
      setCart(c);
      setOrders(o.orders);
    } catch (err) {
      setStatusMsg({ type: "err", text: err instanceof Error ? err.message : "Order failed" });
    }
  }

  async function handleClearCart() {
    const c = await api.clearCart();
    setCart(c);
    setPreview(null);
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg(null);
    try {
      const updated = await api.updateProfile({
        diet,
        allergens: allergensInput
          .split(",")
          .map((a) => a.trim().toLowerCase())
          .filter(Boolean),
        budget: Number(budget) || 500,
        city,
      });
      setProfile(updated);
      setStatusMsg({ type: "ok", text: "Safety profile updated." });
    } catch (err) {
      setStatusMsg({ type: "err", text: err instanceof Error ? err.message : "Update failed" });
    }
  }

  async function handleCancelOrder(orderId: number) {
    setStatusMsg(null);
    try {
      await api.cancelOrder(orderId);
      const o = await api.listOrders();
      setOrders(o.orders);
      setStatusMsg({ type: "ok", text: `Order #${orderId} cancelled.` });
    } catch (err) {
      setStatusMsg({ type: "err", text: err instanceof Error ? err.message : "Cancel failed" });
    }
  }

  if (!token) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl bg-white/80 backdrop-blur-xl border border-indigo-100 shadow-xl p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 rounded-xl bg-indigo-600 text-white">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">SafeCart</h1>
              <p className="text-sm text-slate-500">Twiggy Genie — The AI suggests, server code decides</p>
            </div>
          </div>

          <div className="flex gap-2 mb-6 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setAuthMode("login")}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition ${
                authMode === "login" ? "bg-white text-indigo-700 shadow-sm" : "text-slate-600"
              }`}
            >
              Log in
            </button>
            <button
              type="button"
              onClick={() => setAuthMode("signup")}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition ${
                authMode === "signup" ? "bg-white text-indigo-700 shadow-sm" : "text-slate-600"
              }`}
            >
              Sign up
            </button>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            <input
              type="email"
              required
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <input
              type="password"
              required
              placeholder="Password (min 6 chars)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />

            {authMode === "signup" && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Diet</label>
                    <select
                      value={diet}
                      onChange={(e) => setDiet(e.target.value as DietType)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm"
                    >
                      <option value="veg">Veg</option>
                      <option value="jain">Jain</option>
                      <option value="eggetarian">Eggetarian</option>
                      <option value="nonveg">Non-veg</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Budget (₹)</label>
                    <input
                      type="number"
                      value={budget}
                      onChange={(e) => setBudget(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Allergens (comma-separated)
                  </label>
                  <input
                    type="text"
                    placeholder="peanuts, dairy, shellfish"
                    value={allergensInput}
                    onChange={(e) => setAllergensInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm"
                  />
                </div>
              </>
            )}

            {authError && (
              <p className="text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium transition shadow-sm"
            >
              {authMode === "signup" ? "Create SafeCart Account" : "Sign in"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50/70 via-white to-slate-100 text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-10 backdrop-blur-xl bg-white/80 border-b border-indigo-100">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-600 text-white">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-slate-900 leading-tight">SafeCart</h1>
              <p className="text-xs text-slate-500">
                {profile ? `${profile.diet.toUpperCase()} • ₹${profile.budget} • ${profile.city}` : "Twiggy Genie"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {(["chat", "orders", "profile"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-3.5 py-1.5 rounded-xl text-sm font-medium capitalize transition ${
                  tab === t
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-indigo-50"
                }`}
              >
                {t}
              </button>
            ))}
            <button
              onClick={handleLogout}
              title="Log out"
              className="p-2 rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {statusMsg && (
          <div
            className={`mb-4 px-4 py-3 rounded-xl border text-sm flex items-center gap-2 ${
              statusMsg.type === "ok"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-rose-50 border-rose-200 text-rose-800"
            }`}
          >
            {statusMsg.type === "ok" ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <AlertTriangle className="w-4 h-4" />
            )}
            <span>{statusMsg.text}</span>
          </div>
        )}

        {tab === "chat" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Chat Column */}
            <section className="lg:col-span-2 flex flex-col h-[74vh] rounded-2xl bg-white/80 backdrop-blur border border-indigo-100 shadow-sm overflow-hidden">
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 px-6">
                    <ShieldCheck className="w-10 h-10 text-indigo-400 mb-3" />
                    <p className="font-medium text-slate-700">Ask Genie for something safe to eat</p>
                    <p className="text-sm mt-1">
                      Try: &ldquo;Find top veg restaurants in {profile?.city || "Bengaluru"}&rdquo;
                    </p>
                  </div>
                )}

                {messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap ${
                        m.role === "user"
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-100 text-slate-800"
                      }`}
                    >
                      {m.content}
                    </div>
                    {m.tool_trace && m.tool_trace.length > 0 && (
                      <details className="mt-1.5 max-w-[85%] text-xs text-slate-500">
                        <summary className="cursor-pointer flex items-center gap-1 hover:text-indigo-600">
                          <Wrench className="w-3 h-3" />
                          {m.tool_trace.length} tool call{m.tool_trace.length > 1 ? "s" : ""}
                        </summary>
                        <pre className="mt-1 p-2 rounded-lg bg-slate-900 text-indigo-100 overflow-x-auto text-[11px]">
                          {JSON.stringify(m.tool_trace, null, 2)}
                        </pre>
                      </details>
                    )}
                  </div>
                ))}
                {loadingChat && (
                  <div className="text-sm text-slate-500 italic">Genie is checking rules & menus…</div>
                )}
              </div>

              <form onSubmit={handleSend} className="p-3 border-t border-indigo-100 flex gap-2 bg-white">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask Genie to search, add to cart, or preview your order…"
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  disabled={loadingChat}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white flex items-center gap-1.5 text-sm font-medium"
                >
                  <Send className="w-4 h-4" /> Send
                </button>
              </form>
            </section>

            {/* Cart & Trust Receipt Column */}
            <aside className="rounded-2xl bg-white/80 backdrop-blur border border-indigo-100 shadow-sm p-5 flex flex-col gap-4 h-fit">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold flex items-center gap-2 text-slate-900">
                  <ShoppingCart className="w-4 h-4 text-indigo-600" /> Cart
                </h2>
                {cart && cart.items.length > 0 && (
                  <button
                    onClick={handleClearCart}
                    className="text-xs text-rose-600 hover:underline flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" /> Clear
                  </button>
                )}
              </div>

              {!cart || cart.items.length === 0 ? (
                <p className="text-sm text-slate-500">Your cart is empty.</p>
              ) : (
                <>
                  <div className="text-xs text-slate-500">{cart.restaurant?.name}</div>
                  <ul className="divide-y divide-slate-100 text-sm">
                    {cart.items.map((item) => (
                      <li key={item.dish_id} className="py-2 flex justify-between">
                        <span>
                          {item.name} × {item.quantity}
                        </span>
                        <span className="font-medium">₹{item.subtotal.toFixed(2)}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="flex justify-between font-semibold border-t border-slate-200 pt-2">
                    <span>Total</span>
                    <span>₹{cart.total.toFixed(2)}</span>
                  </div>

                  {/* Trust Receipt */}
                  {cart.trust_receipt && (
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1.5">
                      <div className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                        {cart.trust_receipt.safe_to_order ? (
                          <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <ShieldAlert className="w-4 h-4 text-rose-600" />
                        )}
                        Trust Receipt
                      </div>
                      {cart.trust_receipt.checks.map((chk, i) => (
                        <div key={i} className="text-xs flex items-start gap-1.5">
                          {chk.passed ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                          ) : chk.severity === "warn" ? (
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-500 mt-0.5 shrink-0" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5 text-rose-600 mt-0.5 shrink-0" />
                          )}
                          <span className="text-slate-600">{chk.reason}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {!preview ? (
                    <button
                      onClick={handlePreviewOrder}
                      className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
                    >
                      Preview Order (Generate Approval ID)
                    </button>
                  ) : (
                    <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-3 space-y-2">
                      <p className="text-xs text-indigo-900 font-medium">
                        Ready to confirm ({preview.confirmation_id.slice(0, 12)}…)
                      </p>
                      {preview.trust_receipt.high_value_requires_second_confirm && (
                        <label className="flex items-center gap-2 text-xs text-amber-900 bg-amber-50 p-2 rounded-lg border border-amber-200">
                          <input
                            type="checkbox"
                            checked={secondConfirm}
                            onChange={(e) => setSecondConfirm(e.target.checked)}
                          />
                          Order is above ₹2,000 — I explicitly confirm
                        </label>
                      )}
                      <button
                        onClick={handlePlaceOrder}
                        className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium"
                      >
                        Approve & Place Order
                      </button>
                    </div>
                  )}
                </>
              )}
            </aside>
          </div>
        )}

        {tab === "orders" && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Package className="w-5 h-5 text-indigo-600" /> Orders
            </h2>
            {orders.length === 0 ? (
              <p className="text-sm text-slate-500">No orders placed yet.</p>
            ) : (
              orders.map((o) => (
                <div
                  key={o.order_id}
                  className="rounded-2xl bg-white/80 border border-indigo-100 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                >
                  <div>
                    <div className="font-semibold text-slate-900">
                      Order #{o.order_id} — ₹{o.total.toFixed(2)}
                    </div>
                    <div className="text-xs text-slate-500 flex items-center gap-2 mt-1">
                      <Clock className="w-3.5 h-3.5" /> Status:{" "}
                      <span className="font-semibold text-indigo-700">{o.status}</span>
                    </div>
                    <div className="text-xs text-slate-600 mt-1">
                      {o.items.map((it) => `${it.name} ×${it.quantity}`).join(", ")}
                    </div>
                  </div>
                  {o.can_cancel && (
                    <button
                      onClick={() => handleCancelOrder(o.order_id)}
                      className="px-4 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-sm font-medium"
                    >
                      Cancel Order
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {tab === "profile" && (
          <form
            onSubmit={handleSaveProfile}
            className="max-w-lg rounded-2xl bg-white/80 border border-indigo-100 p-6 shadow-sm space-y-4"
          >
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <UserIcon className="w-5 h-5 text-indigo-600" /> Safety Profile (User-Only)
            </h2>
            <p className="text-xs text-slate-500">
              Genie cannot modify your diet or allergens. Changes here are enforced immediately by the server.
            </p>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Diet</label>
              <select
                value={diet}
                onChange={(e) => setDiet(e.target.value as DietType)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm"
              >
                <option value="veg">Veg</option>
                <option value="jain">Jain</option>
                <option value="eggetarian">Eggetarian</option>
                <option value="nonveg">Non-veg</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Allergens (comma-separated)
              </label>
              <input
                type="text"
                value={allergensInput}
                onChange={(e) => setAllergensInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Budget (₹)</label>
                <input
                  type="number"
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
            >
              Save Safety Profile
            </button>
          </form>
        )}
      </main>
    </div>
  );
}