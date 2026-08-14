import { Navigate } from "react-router-dom";
import { isLoggedIn } from "../utils/auth";

// Wrap any route that requires a logged-in user. If there's no token,
// bounce straight to /login instead of rendering a page that will just
// fail its API calls silently.
export default function ProtectedRoute({ children }) {
  if (!isLoggedIn()) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
