import { getToken } from "./auth";

// Decode the payload of the stored JWT without any external library.
// Returns null if there's no token or it can't be parsed.
export function decodeToken() {
  const token = getToken();

  if (!token) return null;

  try {
    const payload = token.split(".")[1];
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
}

export function getCurrentUserId() {
  const decoded = decodeToken();
  return decoded?.id || null;
}
