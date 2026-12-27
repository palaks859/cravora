import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, X } from "lucide-react";
import {
  api,
  getToken,
  setToken,
  type Cart,
  type DietType,
  type OrderSummary,
  type Profile,
  type TrustReceipt,
} from "./api";
import { AuthScreen } from "./components/AuthScreen";
import { ChatView, type ChatMsg } from "./components/ChatView";
import { Navbar, type AppTab } from "./components/Navbar";
import { OrdersView } from "./components/OrdersView";
import { ProfileView } from "./components/ProfileView";

interface ToastItem {
  id: number;
  type: "ok" | "err";
  text: string;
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

  const [tab, setTab] = useState<AppTab>("chat");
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
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [mobileCartOpen, setMobileCartOpen] = useState(false);

  function pushToast(type: "ok" | "err", text: string) {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, type, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }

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
    setToasts([]);
    setMobileCartOpen(false);
  }

  async function sendChatMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loadingChat) return;
    const prevCount = cart?.items.reduce((s, i) => s + i.quantity, 0) ?? 0;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setLoadingChat(true);
    try {
      const res = await api.chat(trimmed);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: res.reply, tool_trace: res.tool_trace },
      ]);
      setCart(res.cart);
      const nextCount = res.cart?.items.reduce((s, i) => s + i.quantity, 0) ?? 0;
      if (nextCount > prevCount) {
        pushToast("ok", "Added to bag");
      }
      const o = await api.listOrders();
      setOrders(o.orders);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Error: ${err instanceof Error ? err.message : "Failed to reach Cravora."}`,
        },
      ]);
    } finally {
      setLoadingChat(false);
    }
  }

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    sendChatMessage(input);
  }

  async function handlePreviewOrder() {
    try {
      const res = await api.previewOrder();
      setPreview(res);
      setSecondConfirm(false);
    } catch (err) {
      pushToast("err", err instanceof Error ? err.message : "Preview failed");
    }
  }

  async function handlePlaceOrder() {
    if (!preview) return;
    try {
      const order = await api.placeOrder(preview.confirmation_id, secondConfirm);
      setPreview(null);
      setSecondConfirm(false);
      setMobileCartOpen(false);
      pushToast("ok", `Order #${order.order_id} placed for ₹${order.total.toFixed(2)}`);
      const [c, o] = await Promise.all([api.getCart(), api.listOrders()]);
      setCart(c);
      setOrders(o.orders);
    } catch (err) {
      pushToast("err", err instanceof Error ? err.message : "Order failed");
    }
  }

  async function handleClearCart() {
    const c = await api.clearCart();
    setCart(c);
    setPreview(null);
    pushToast("ok", "Bag cleared");
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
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
      pushToast("ok", "Profile saved");
    } catch (err) {
      pushToast("err", err instanceof Error ? err.message : "Update failed");
    }
  }

  async function handleCancelOrder(orderId: number) {
    try {
      await api.cancelOrder(orderId);
      const o = await api.listOrders();
      setOrders(o.orders);
      pushToast("ok", `Order #${orderId} cancelled`);
    } catch (err) {
      pushToast("err", err instanceof Error ? err.message : "Cancel failed");
    }
  }

  function handleReorder(order: OrderSummary) {
    const summary = order.items
      .map((it) => `${it.quantity}x ${it.name} (dish_id ${it.dish_id})`)
      .join(", ");
    setTab("chat");
    sendChatMessage(`Reorder these items to my cart: ${summary}`);
  }

  if (!token) {
    return (
      <AuthScreen
        authMode={authMode}
        setAuthMode={setAuthMode}
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        diet={diet}
        setDiet={setDiet}
        allergensInput={allergensInput}
        setAllergensInput={setAllergensInput}
        budget={budget}
        setBudget={setBudget}
        city={city}
        setCity={setCity}
        authError={authError}
        onSubmit={handleAuth}
      />
    );
  }

  const cartCount = cart?.items.reduce((sum, i) => sum + i.quantity, 0) ?? 0;

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#1C1917] flex flex-col">
      <Navbar
        profile={profile}
        tab={tab}
        setTab={setTab}
        onLogout={handleLogout}
        cartCount={cartCount}
        ordersCount={orders.length}
        onOpenMobileCart={() => setMobileCartOpen(true)}
      />

      <main
        className={`flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 ${
          tab === "chat" ? "py-2" : "py-5 sm:py-6 pb-20 lg:pb-8"
        }`}
      >
        <div key={tab} className="transition-opacity duration-200">
          {tab === "chat" && (
            <ChatView
              profile={profile}
              cart={cart}
              messages={messages}
              input={input}
              setInput={setInput}
              loadingChat={loadingChat}
              onSend={handleSend}
              onQuickSend={sendChatMessage}
              preview={preview}
              secondConfirm={secondConfirm}
              setSecondConfirm={setSecondConfirm}
              onClearCart={handleClearCart}
              onPreviewOrder={handlePreviewOrder}
              onPlaceOrder={handlePlaceOrder}
              onCancelPreview={() => setPreview(null)}
              mobileCartOpen={mobileCartOpen}
              setMobileCartOpen={setMobileCartOpen}
            />
          )}

          {tab === "orders" && (
            <OrdersView
              orders={orders}
              onCancelOrder={handleCancelOrder}
              onBrowseChat={() => setTab("chat")}
              onReorder={handleReorder}
            />
          )}

          {tab === "profile" && (
            <ProfileView
              diet={diet}
              setDiet={setDiet}
              allergensInput={allergensInput}
              setAllergensInput={setAllergensInput}
              budget={budget}
              setBudget={setBudget}
              city={city}
              setCity={setCity}
              onSave={handleSaveProfile}
            />
          )}
        </div>
      </main>

      {/* Floating Toast Notifications */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed top-20 right-4 z-50 flex flex-col gap-2 max-w-xs w-full pointer-events-none"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`pointer-events-auto px-4 py-3 rounded-2xl border text-xs font-bold flex items-center justify-between gap-2.5 shadow-[0_10px_28px_rgba(28,25,23,0.14)] transition-all ${
                t.type === "ok"
                  ? "bg-[#1C1917] border-[#292524] text-white"
                  : "bg-[#FEF2F2] border-[#FECACA] text-[#DC2626]"
              }`}
            >
              <div className="flex items-center gap-2">
                {t.type === "ok" ? (
                  <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                )}
                <span>{t.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
                className="p-0.5 rounded hover:bg-white/10 transition cursor-pointer"
                aria-label="Dismiss toast"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
