const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");

export type DietType = "veg" | "jain" | "eggetarian" | "nonveg";

export interface Profile {
  user_id: number;
  email: string;
  address: string;
  location: string;
  city: string;
  diet: DietType;
  allergens: string[];
  budget: number;
}

export interface RuleCheck {
  rule: string;
  passed: boolean;
  severity: "block" | "warn" | "info";
  reason: string;
}

export interface TrustReceipt {
  total: number;
  safe_to_order: boolean;
  high_value_requires_second_confirm: boolean;
  checks: RuleCheck[];
  blocked: { dish_id: number; name: string; rule: string; reason: string }[];
}

export interface CartItem {
  dish_id: number;
  name: string;
  price: number;
  quantity: number;
  subtotal: number;
  veg: boolean;
  jain: boolean;
  allergens: string[] | null;
}

export interface Cart {
  cart_id: number;
  version: number;
  restaurant: { id: number; name: string; is_open: boolean } | null;
  items: CartItem[];
  total: number;
  trust_receipt: TrustReceipt | null;
}

export interface ToolTrace {
  tool: string;
  args: Record<string, unknown>;
  result: Record<string, unknown>;
}

export interface ChatResponse {
  reply: string;
  tool_trace: ToolTrace[];
  cart: Cart;
}

export interface OrderSummary {
  order_id: number;
  confirmation_id: string | null;
  restaurant_id: number;
  total: number;
  status: string;
  can_cancel: boolean;
  placed_at: string;
  cancelled_at: string | null;
  items: { dish_id: number; name: string; price: number; quantity: number }[];
}

export function getToken(): string | null {
  return localStorage.getItem("safecart_token");
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem("safecart_token", token);
  else localStorage.removeItem("safecart_token");
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const err = await res.json();
      detail = err.detail || detail;
    } catch {
      // ignore json parse error
    }
    throw new Error(detail);
  }
  return res.json();
}

export const api = {
  signup: (body: { email: string; password: string; diet: DietType; allergens: string[]; budget: number; city: string }) =>
    request<{ access_token: string }>("/api/auth/signup", { method: "POST", body: JSON.stringify(body) }),
  login: (body: { email: string; password: string }) =>
    request<{ access_token: string }>("/api/auth/login", { method: "POST", body: JSON.stringify(body) }),
  getProfile: () => request<Profile>("/api/profile"),
  updateProfile: (body: Partial<Omit<Profile, "user_id" | "email">>) =>
    request<Profile>("/api/profile", { method: "PUT", body: JSON.stringify(body) }),
  getCart: () => request<Cart>("/api/cart"),
  clearCart: () => request<Cart>("/api/cart", { method: "DELETE" }),
  previewOrder: () =>
    request<{ confirmation_id: string; expires_at: string; trust_receipt: TrustReceipt }>("/api/orders/preview", {
      method: "POST",
    }),
  placeOrder: (confirmation_id: string, second_confirm = false) =>
    request<OrderSummary>("/api/orders/place", {
      method: "POST",
      body: JSON.stringify({ confirmation_id, second_confirm }),
    }),
  listOrders: () => request<{ orders: OrderSummary[] }>("/api/orders"),
  cancelOrder: (orderId: number) => request<OrderSummary>(`/api/orders/${orderId}/cancel`, { method: "POST" }),
  chat: (message: string) => request<ChatResponse>("/api/chat", { method: "POST", body: JSON.stringify({ message }) }),
  chatHistory: () =>
    request<{ messages: { id: number; role: string; content: string; created_at: string }[] }>("/api/chat/history"),
};