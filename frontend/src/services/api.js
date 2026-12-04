import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Attach logged-in user ID and role headers to every API request
api.interceptors.request.use((config) => {
  const user = getAuthUser();
  if (user?.id) {
    config.headers["x-user-id"] = user.id;
    config.headers["x-user-role"] = user.role || "user";
  }
  return config;
});

export function saveAuth(user) {
  localStorage.setItem("tg_user", JSON.stringify(user));
}

export function getAuthUser() {
  try {
    const raw = localStorage.getItem("tg_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearAuth() {
  localStorage.removeItem("tg_user");
}

export default api;
