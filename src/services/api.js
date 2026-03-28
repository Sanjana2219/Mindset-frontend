/**
 * MindSet AI — API Service
 * Place this file at: src/services/api.js
 *
 * Fixes white screen caused by missing module import in App.jsx & SafeSpaceApp.jsx
 * and incorrect environment variable access in a Vite app.
 */

// In Vite, use import.meta.env.* instead of process.env.*
// Default backend: hosted Railway instance
const BASE_URL =
  import.meta.env.VITE_API_URL || "https://mindset-ai-production.up.railway.app/api";

const TIMEOUT_MS =
  Number(import.meta.env.VITE_API_TIMEOUT) || 10000;

// ─── helpers ────────────────────────────────────────────────────────────────

function getToken() {
  return localStorage.getItem("token") || "";
}

function authHeaders() {
  const token = getToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

/**
 * Wrapper around fetch with:
 *  - timeout support
 *  - automatic JSON parsing
 *  - unified error handling
 */
async function request(path, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: { ...authHeaders(), ...(options.headers || {}) },
      signal: controller.signal,
    });

    clearTimeout(timer);

    // Try to parse JSON; fall back to text
    let data;
    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      data = await res.json();
    } else {
      data = await res.text();
    }

    if (!res.ok) {
      const message =
        (typeof data === "object" && data?.message) ||
        `Request failed with status ${res.status}`;
      throw new Error(message);
    }

    return data;
  } catch (err) {
    clearTimeout(timer);
    if (err.name === "AbortError") {
      throw new Error("Request timed out. Please check your connection.");
    }
    if (err instanceof TypeError) {
      throw new Error(
        "Cannot connect to API server. Please ensure backend is running, or continue in offline mode.",
      );
    }
    throw err;
  }
}

// ─── API service object ──────────────────────────────────────────────────────

const apiService = {
  /** Publicly expose/set token so App.jsx can do: apiService.token = token */
  get token() {
    return getToken();
  },
  set token(val) {
    if (val) {
      localStorage.setItem("token", val);
    } else {
      localStorage.removeItem("token");
    }
  },

  // ── Auth ──────────────────────────────────────────────────────────────────

  async login({ email, password, role, name }) {
    const data = await request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password, role, name }),
    });
    if (data.token) {
      this.token = data.token;
      localStorage.setItem("user", JSON.stringify(data.user));
    }
    return data; // expects { user, token }
  },

  async register({ name, email, password, role }) {
    const data = await request("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password, role }),
    });
    if (data.token) {
      this.token = data.token;
      localStorage.setItem("user", JSON.stringify(data.user));
    }
    return data; // expects { user, token }
  },

  logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  },

  // ── Chat ─────────────────────────────────────────────────────────────────

  async sendMessage(message) {
    return request("/chat/message", {
      method: "POST",
      body: JSON.stringify({ message }),
    });
    // expects { message: "AI reply text" }
  },

  async getChatHistory() {
    return request("/chat/history");
    // expects Array<{ id, who, html?, text? }>
  },

  // ── Mood ─────────────────────────────────────────────────────────────────

  async logMood({ mood, timestamp, note }) {
    return request("/mood/log", {
      method: "POST",
      body: JSON.stringify({ mood, timestamp, note }),
    });
  },

  async getMoodHistory() {
    return request("/mood/history");
  },

  // ── Booking ──────────────────────────────────────────────────────────────

  async createBooking(bookingData) {
    return request("/booking/create", {
      method: "POST",
      body: JSON.stringify(bookingData),
    });
  },

  async getBookings() {
    return request("/booking/list");
  },

  // ── Requests (counsellor) ────────────────────────────────────────────────

  async getRequests() {
    return request("/requests");
  },

  async updateRequest(id, status) {
    return request(`/requests/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },
};

export default apiService;