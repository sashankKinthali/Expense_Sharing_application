import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";

export default function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAll = async () => {
    setLoading(true);
    setError("");

    try {
      const [dashboardRes, expensesRes] = await Promise.all([
        API.get("/users/dashboard"),
        API.get("/expenses"),
      ]);

      setDashboard(dashboardRes.data.dashboard);
      setExpenses(expensesRes.data.expenses || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  return (
    <div className="page">
      <h1>Dashboard</h1>

      {loading && <p>Loading...</p>}

      {error && <p className="error-text">{error}</p>}

      {!loading && dashboard && (
        <div className="stat-grid">
          <div className="stat-card">
            <div className="stat-label">Total Expenses</div>
            <div className="stat-value">{dashboard.totalExpenses}</div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Total Spent</div>
            <div className="stat-value">Rs. {dashboard.totalSpent}</div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Total Paid</div>
            <div className="stat-value">Rs. {dashboard.totalPaid}</div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Total Received</div>
            <div className="stat-value">Rs. {dashboard.totalReceived}</div>
          </div>
        </div>
      )}

      <div className="section-header">
        <h2>Recent Expenses</h2>
        <Link className="btn" to="/add-expense">
          + Add Expense
        </Link>
      </div>

      {!loading && expenses.length === 0 && (
        <p>No expenses yet. Add your first one to get started.</p>
      )}

      {!loading && expenses.length > 0 && (
        <div className="card-list">
          {expenses.slice(0, 10).map((expense) => (
            <div className="card" key={expense._id}>
              <div className="expense-row">
                <strong>{expense.title}</strong>
                <span>Rs. {expense.amount}</span>
              </div>
              <div className="expense-meta">
                Paid by {expense.paidBy?.name || "Unknown"} - split{" "}
                {expense.participants?.length || 0} ways
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
