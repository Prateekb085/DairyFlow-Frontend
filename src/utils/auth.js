
export function getTokenExpiry(token) {
  if (!token) return null;

  try {
    const parts = token.split(".");

    if (parts.length !== 3) return null;

    const base64 = parts[1]
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    const payload = JSON.parse(atob(base64));

    return Number.isFinite(payload.exp)
      ? payload.exp * 1000
      : null;
  } catch {
    return null;
  }
}

export function isTokenExpired(token) {
  const expiry = getTokenExpiry(token);

  return expiry === null || Date.now() >= expiry;
}

export function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
}

export function logoutSession(
  message = "Your session has expired. Please login again."
) {
  clearSession();

  if (window.location.pathname !== "/login") {
    sessionStorage.setItem("sessionMessage", message);
    window.location.replace("/login");
  }
}
