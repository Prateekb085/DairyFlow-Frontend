import axios from "axios";
import { isTokenExpired, logoutSession } from "../utils/auth";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL || "http://localhost:8080/api",
});

// Check whether the request is for login
function isLoginRequest(config) {
  return config?.url?.split("?")[0] === "/auth/login";
}

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Login does not require an existing token
    if (isLoginRequest(config)) {
      return config;
    }

    const token = localStorage.getItem("token");

    // Check for missing or expired token
    if (!token || isTokenExpired(token)) {
      logoutSession();

      return Promise.reject(
        new axios.CanceledError("Session expired")
      );
    }

    // Attach JWT token
    config.headers.Authorization = `Bearer ${token}`;

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,

  (error) => {
    if (isLoginRequest(error.config)) {
      return Promise.reject(error);
    }

    const status = error.response?.status;
    const token = localStorage.getItem("token");

    const requestToken =
      error.config?.headers?.Authorization;

    // Ignore errors from previous login sessions
    if (!token || requestToken !== `Bearer ${token}`) {
      return Promise.reject(error);
    }

    // Unauthorized
    if (status === 401) {
      logoutSession(
        "Your session is invalid or expired. Please login again."
      );
    }

    // Forbidden
    if (status === 403) {
      if (isTokenExpired(token)) {
        logoutSession();
      } else {
        console.warn("Access denied: Insufficient permissions");
      }
    }

    return Promise.reject(error);
  }
);

export default api;