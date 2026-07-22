import Cookies from "js-cookie";
import { NotificationItem } from "../components/NotificationBell";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000";

// Get JWT token from cookie (primary) or localStorage (fallback)
function getAuthHeader() {
  // Prefer the cookie used across the app (set by login)
  try {
    const cookie = Cookies.get("admin");
    if (cookie) {
      const parsed = JSON.parse(cookie);
      if (parsed?.accessToken) {
        return { Authorization: `Bearer ${parsed.accessToken}` };
      }
    }
  } catch (e) {
    // ignore JSON parse errors
  }

  // Fallback to legacy localStorage key if present
  try {
    const token = localStorage.getItem("admin_token");
    if (token) {
      return { Authorization: `Bearer ${token}` };
    }
  } catch (e) {
    // localStorage might not be available in some contexts
  }

  return {};
}

// TODO: Adjust endpoints and field mappings to match your Laravel backend
export async function fetchAdminNotifications(): Promise<NotificationItem[]> {
  const results: NotificationItem[] = [];
  const headers = getAuthHeader();

  const [ordersRes, applicationsRes, messagesRes, businessRes, dealersRes] =
    await Promise.all([
      fetch(`${API_BASE}/orders/recent`, { headers }).catch(() => null),
      fetch(`${API_BASE}/applications/recent`, { headers }).catch(() => null),
      fetch(`${API_BASE}/messages/recent`, { headers }).catch(() => null),
      fetch(`${API_BASE}/business-inquiries/recent`, { headers }).catch(() => null),
      fetch(`${API_BASE}/dealer-applications/recent`, { headers }).catch(() => null),
    ]);

  const safeJson = async (res: Response | null) => {
    if (!res || !res.ok) return null;
    try {
      return await res.json();
    } catch {
      return null;
    }
  };

  const [orders, applications, messages, business, dealers] = await Promise.all([
    safeJson(ordersRes),
    safeJson(applicationsRes),
    safeJson(messagesRes),
    safeJson(businessRes),
    safeJson(dealersRes),
  ]);

  if (Array.isArray(orders)) {
    orders.forEach((o: any) => {
      results.push({
        id: o.id,
        type: "order",
        title: `#${o.id} ${o.customer_name ?? ""}`.trim(),
        description: `${o.total ?? ""} ${o.currency ?? "USD"} order`,
        createdAt: o.created_at,
        link: `/orders/${o.id}`,
        read: !!o.read,
      });
    });
  }

  if (Array.isArray(applications)) {
    applications.forEach((a: any) => {
      results.push({
        id: a.id,
        type: "application",
        title: a.name ?? a.title ?? "New application",
        description: a.email ?? a.position,
        createdAt: a.created_at,
        link: `/applications`,
        read: !!a.read,
      });
    });
  }

  if (Array.isArray(messages)) {
    messages.forEach((m: any) => {
      results.push({
        id: m.id,
        type: "message",
        title: m.name ?? "New message",
        description: m.subject ?? m.message,
        createdAt: m.created_at,
        link: `/messages`,
        read: !!m.read,
      });
    });
  }

  if (Array.isArray(business)) {
    business.forEach((b: any) => {
      results.push({
        id: b.id,
        type: "business_inquiry",
        title: b.company_name ?? "Business inquiry",
        description: b.email,
        createdAt: b.created_at,
        link: `/business-inquiries`,
        read: !!b.read,
      });
    });
  }

  if (Array.isArray(dealers)) {
    dealers.forEach((d: any) => {
      results.push({
        id: d.id,
        type: "dealer_application",
        title: d.name ?? "Dealer application",
        description: d.company_name ?? d.email,
        createdAt: d.created_at,
        link: `/dealer-applications`,
        read: !!d.read,
      });
    });
  }

  results.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));

  return results;
}
