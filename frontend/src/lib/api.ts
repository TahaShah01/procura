import axios from "axios";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Redirect to login on 401
    if (error.response?.status === 401 && typeof window !== "undefined") {
      if (!window.location.pathname.startsWith("/login")) {
        window.location.href = `/login?redirect=${window.location.pathname}`;
      }
    }
    return Promise.reject(error);
  }
);

/**
 * Lightweight fetch wrapper that replaces direct /api/ calls.
 * Strips the /api/ prefix from path since API_URL already includes the base path.
 */
export async function apiFetch(path: string, init?: RequestInit) {
  // Strip leading /api/ since it's already in API_URL base
  const cleanPath = path.replace(/^\/api\//, "/").replace(/^\/api$/, "/");
  const url = `${API_URL}${cleanPath.startsWith("/") ? cleanPath : "/" + cleanPath}`;
  const res = await fetch(url, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  return res;
}
