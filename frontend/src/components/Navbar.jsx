import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import API from "../services/api";
import { logout } from "../utils/auth";

export default function Navbar() {
  const [userName, setUserName] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    API.get("/users/profile")
      .then((res) => {
        if (isMounted) {
          setUserName(res.data.user?.name || "");
        }
      })
      .catch(() => {
        // Silently ignore — if this fails the response interceptor
        // will already be handling an expired/invalid token redirect.
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleLogout = () => {
    logout(navigate);
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">Expense Sharing</div>

      <div className="navbar-links">
        <NavLink
          to="/dashboard"
          className={({ isActive }) => (isActive ? "active" : "")}
        >
          Dashboard
        </NavLink>

        <NavLink
          to="/add-expense"
          className={({ isActive }) => (isActive ? "active" : "")}
        >
          Add Expense
        </NavLink>

        <NavLink
          to="/balances"
          className={({ isActive }) => (isActive ? "active" : "")}
        >
          Balances
        </NavLink>
      </div>

      <div className="navbar-user">
        {userName && <span className="navbar-username">Hi, {userName}</span>}
        <button className="btn btn-secondary" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
}
