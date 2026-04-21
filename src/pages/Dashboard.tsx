import { useAuth } from "../auth/AuthContext";
import "./dashboard.css";

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="dashboard-container">

      <div className="dashboard-header">
        <div>
          <h1>Controlcaire Dashboard</h1>
          {user && (
            <p className="user-info">
              Logged in as <strong>{user.username}</strong> •{" "}
              <span className="role-badge">{user.role}</span>
            </p>
          )}
        </div>
      </div>

      <div className="card-grid">
        <div className="card">
          <h3>Total Prescriptions</h3>
          <p className="card-value">—</p>
        </div>

        <div className="card">
          <h3>Dispenses Today</h3>
          <p className="card-value">—</p>
        </div>

        <div className="card">
          <h3>Corrections This Week</h3>
          <p className="card-value">—</p>
        </div>

        <div className="card">
          <h3>Active Pharmacies</h3>
          <p className="card-value">—</p>
        </div>
      </div>

    </div>
  );
}
