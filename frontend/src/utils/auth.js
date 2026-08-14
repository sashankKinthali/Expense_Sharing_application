// Small helper around localStorage token handling so components don't
// each reimplement this logic.

export function getToken() {
  return localStorage.getItem("token");
}

export function setToken(token) {
  localStorage.setItem("token", token);
}

export function clearToken() {
  localStorage.removeItem("token");
}

export function isLoggedIn() {
  return Boolean(getToken());
}

export function logout(navigate) {
  clearToken();
  if (navigate) {
    navigate("/login");
  } else {
    window.location.href = "/login";
  }
}
