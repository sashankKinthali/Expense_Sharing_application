import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

export default function AddExpense() {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [users, setUsers] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const fetchUsers = async () => {
    setLoadingUsers(true);

    try {
      const res = await API.get("/users");
      setUsers(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load users");
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCheckbox = (id) => {
    setParticipants((prev) =>
      prev.includes(id)
        ? prev.filter((p) => p !== id)
        : [...prev, id]
    );
  };

  const validate = () => {
    if (!title.trim()) return "Title is required";
    const numericAmount = Number(amount);
    if (!amount || Number.isNaN(numericAmount) || numericAmount <= 0) {
      return "Enter a valid amount greater than 0";
    }
    if (participants.length === 0) {
      return "Select at least one participant";
    }
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      // paidBy is derived server-side from the auth token -- the backend
      // ignores anything sent here, so we don't send it at all.
      await API.post("/expenses", {
        title: title.trim(),
        amount: Number(amount),
        participants,
      });

      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add expense");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <h1>Add Expense</h1>

      <form className="form" onSubmit={handleSubmit}>
        <label>
          Expense Title
          <input
            type="text"
            placeholder="e.g. Dinner, Groceries"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>

        <label>
          Amount (Rs.)
          <input
            type="number"
            placeholder="0.00"
            min="0"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </label>

        <fieldset className="participants-fieldset">
          <legend>Select Participants</legend>

          {loadingUsers && <p>Loading users...</p>}

          {!loadingUsers && users.length === 0 && (
            <p>No other users found yet.</p>
          )}

          {users.map((user) => (
            <label className="checkbox-row" key={user._id}>
              <input
                type="checkbox"
                checked={participants.includes(user._id)}
                onChange={() => handleCheckbox(user._id)}
              />
              {user.name}
            </label>
          ))}
        </fieldset>

        {error && <p className="error-text">{error}</p>}

        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? "Adding..." : "Add Expense"}
        </button>
      </form>
    </div>
  );
}
