import { useEffect, useState } from "react";
import API from "../services/api";
import { getCurrentUserId } from "../utils/jwt";

export default function Balances() {
  const [balances, setBalances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [settlingKey, setSettlingKey] = useState(null);

  const currentUserId = getCurrentUserId();

  const fetchBalances = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await API.get("/expenses/balances");
      setBalances(res.data.balances || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load balances"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBalances();
  }, []);

  const handleSettle = async (balance) => {
    const key = `${balance.fromId}_${balance.toId}`;
    setSettlingKey(key);

    try {
      await API.post("/settlements", {
        to: balance.toId,
        amount: balance.amount,
      });

      // Refresh so the settled balance drops off the list.
      await fetchBalances();
    } catch (err) {
      alert(
        err.response?.data?.message || "Failed to record settlement"
      );
    } finally {
      setSettlingKey(null);
    }
  };

  return (
    <div className="page">
      <h1>Balances</h1>
      <p className="page-subtitle">Who owes whom, across all expenses.</p>

      {loading && <p>Loading balances…</p>}

      {error && <p className="error-text">{error}</p>}

      {!loading && !error && balances.length === 0 && (
        <p>No outstanding balances — everyone's settled up.</p>
      )}

      {!loading && balances.length > 0 && (
        <div className="card-list">
          {balances.map((b) => {
            const key = `${b.fromId}_${b.toId}`;
            // Only the person who owes money can settle it from their side.
            const canSettle = b.fromId === currentUserId;

            return (
              <div className="card balance-card" key={key}>
                <div className="balance-line">
                  <strong>{b.from}</strong> owes{" "}
                  <strong>{b.to}</strong>
                </div>

                <div className="balance-amount">
                  ₹{b.amount.toFixed(2)}
                </div>

                {canSettle && (
                  <button
                    className="btn"
                    disabled={settlingKey === key}
                    onClick={() => handleSettle(b)}
                  >
                    {settlingKey === key ? "Settling…" : "Mark as Settled"}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
