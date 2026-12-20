import { STORAGE_KEYS } from "../config/defaults";

// Strictly points to the live Render backend (never localhost:3000)
export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "https://m-k-impex.onrender.com"
).replace(/\/+$/, "");

const getToken = () => {
  try {
    return localStorage.getItem(STORAGE_KEYS.token);
  } catch {
    return null;
  }
};

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

async function request(path, options = {}) {
  const { skipAuth = false, rawResponse = false, ...fetchOptions } = options;
  const token = skipAuth ? null : getToken();
  const headers = {
    ...(fetchOptions.body ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(fetchOptions.headers || {}),
  };

  let res;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      ...fetchOptions,
      headers,
      body: fetchOptions.body ? JSON.stringify(fetchOptions.body) : undefined,
    });
  } catch (err) {
    throw new ApiError(
      "Unable to reach the live server. It may be waking up or blocked by network/CORS. Please try again in a few seconds.",
      0,
      err
    );
  }

  if (rawResponse) {
    if (!res.ok) {
      let msg = `Request failed (${res.status})`;
      try {
        const json = await res.json();
        if (json?.message) msg = json.message;
      } catch {
        // non-JSON error
      }
      throw new ApiError(msg, res.status);
    }
    return res;
  }

  let data = null;
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    data = await res.json();
  } else {
    const text = await res.text();
    data = text ? { message: text } : null;
  }

  if (!res.ok) {
    if (res.status === 401 && !skipAuth && path !== "/api/auth/login") {
      window.dispatchEvent(new CustomEvent("mk:unauthorized"));
    }
    throw new ApiError(data?.message || `Request failed (${res.status})`, res.status, data);
  }

  return data;
}

export const api = {
  // Public health check (great to wake Render)
  health: () => request("/", { skipAuth: true }),

  // Auth
  login: (username, password) =>
    request("/api/auth/login", {
      method: "POST",
      body: { username: String(username || "").trim().toLowerCase(), password },
      skipAuth: true,
    }),
  requestStatus: (id, pollKey) =>
    request(
      `/api/auth/request-status/${encodeURIComponent(id)}?pollKey=${encodeURIComponent(
        pollKey
      )}`,
      { skipAuth: true }
    ),
  me: () => request("/api/auth/me"),

  // Meta
  getFormMeta: () => request("/api/meta/form-data"),

  // Buyers
  searchBuyers: (q) =>
    request(`/api/buyers/search?q=${encodeURIComponent(q || "")}`),

  // Invoices
  listInvoices: (q = "") =>
    request(`/api/invoices${q ? `?q=${encodeURIComponent(q)}` : ""}`),
  getInvoice: (id) => request(`/api/invoices/${encodeURIComponent(id)}`),
  createInvoice: (payload) =>
    request("/api/invoices", { method: "POST", body: payload }),
  updateInvoice: (id, payload) =>
    request(`/api/invoices/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: payload,
    }),
  deleteInvoice: (id) =>
    request(`/api/invoices/${encodeURIComponent(id)}`, { method: "DELETE" }),
  setPaymentStatus: (id, status) =>
    request(`/api/invoices/${encodeURIComponent(id)}/payment-status`, {
      method: "PATCH",
      body: { status },
    }),
  getInvoiceQr: (id) => request(`/api/invoices/${encodeURIComponent(id)}/qr`),
  downloadInvoicePdf: (id) =>
    request(`/api/invoices/${encodeURIComponent(id)}/pdf`, {
      rawResponse: true,
    }),

  // Summary (Main Admin only)
  getSummary: ({ fy, month, buyer } = {}) => {
    const params = new URLSearchParams();
    if (fy) params.set("fy", String(fy));
    if (month) params.set("month", String(month));
    if (buyer) params.set("buyer", buyer);
    const qs = params.toString();
    return request(`/api/summary${qs ? `?${qs}` : ""}`);
  },
};
