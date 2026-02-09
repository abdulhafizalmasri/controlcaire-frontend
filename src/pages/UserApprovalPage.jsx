import { useEffect, useState } from "react";
import api from "../api/api";

export default function UserApprovalPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .get("/users/pending")
      .then(res => setUsers(res.data))
      .catch(() => setError("Failed to load pending users"))
      .finally(() => setLoading(false));
  }, []);

  const approve = async (id) => {
    try {
      await api.post(`/users/${id}/approve`);
      setUsers(prev => prev.filter(u => u.user_id !== id));
    } catch {
      alert("Failed to approve user");
    }
  };

  const reject = async (id) => {
    if (!window.confirm("Reject this user request?")) return;

    try {
      await api.post(`/users/${id}/reject`);
      setUsers(prev => prev.filter(u => u.user_id !== id));
    } catch {
      alert("Failed to reject user");
    }
  };

  if (loading) return <p>Loading pending users…</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  return (
    <div>
      <h2>Pending User Requests</h2>

      {users.length === 0 && (
        <p>No pending user requests.</p>
      )}

      {users.map(u => (
        <div
          key={u.user_id}
          style={{
            border: "1px solid #ddd",
            padding: 12,
            marginBottom: 10,
            borderRadius: 4
          }}
        >
          <strong>{u.full_name}</strong>
          <div>Username: {u.username}</div>
          <div>Role: {u.application_role}</div>
          <div>Pharmacy: {u.pharmacy_id ?? "—"}</div>

          <div style={{ marginTop: 10 }}>
            <button onClick={() => approve(u.user_id)}>
              Approve
            </button>

            <button
              onClick={() => reject(u.user_id)}
              style={{ marginLeft: 10 }}
            >
              Reject
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
