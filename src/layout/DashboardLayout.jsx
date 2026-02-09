import { Link, Outlet } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function DashboardLayout() {
  const { user, logout } = useAuth();

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>

      {/* Sidebar */}
      <aside
        style={{
          width: 220,
          background: "#1f2937",
          color: "#fff",
          padding: 20,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between"
        }}
      >
        {/* Top */}
        <div>
          <h3>Controlcaire</h3>

          <p style={{ fontSize: 12, marginTop: 10 }}>Logged in as:</p>
          <strong>{user?.username}</strong>
          <div style={{ fontSize: 12, opacity: 0.8 }}>
            {user?.role}
          </div>

          <nav style={{ marginTop: 25 }}>
            <ul style={{ listStyle: "none", padding: 0, lineHeight: "1.9em" }}>

              {/* Accessible to BOTH roles */}
              <li>
                <Link to="/" style={{ color: "#fff" }}>Dashboard</Link>
              </li>

              {/* Pharmacist ONLY */}
              {user?.role === "Pharmacist" && (
                <>
                  <li>
                    <Link to="/prescriptions" style={{ color: "#fff" }}>
                      Prescriptions
                    </Link>
                  </li>
                  <li>
                    <Link to="/dispense" style={{ color: "#fff" }}>
                      Dispense
                    </Link>
                  </li>
                  <li>
                    <Link to="/inventory" style={{ color: "#fff" }}>
                      Inventory
                    </Link>
                  </li>
                  <li>
                    <Link to="/reports" style={{ color: "#fff" }}>
                      Reports
                    </Link>
                  </li>
                </>
              )}

              {/* MOPH AUDITOR ONLY */}
              {user?.role === "MOPH_Auditor" && (
                <>
                  <li>
                    <Link to="/audit" style={{ color: "#fff" }}>
                      Audit Logs
                    </Link>
                  </li>
                  <li>
                    <Link to="/users-approval" style={{ color: "#fff" }}>
                      User Approvals
                    </Link>
                  </li>
                </>
              )}

            </ul>
          </nav>
        </div>

        {/* Bottom (Logout) */}
        <div>
          <hr style={{ borderColor: "#374151" }} />
          <button
            onClick={logout}
            style={{
              marginTop: 10,
              width: "100%",
              padding: "8px 10px",
              background: "#ef4444",
              border: "none",
              color: "#fff",
              cursor: "pointer"
            }}
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, padding: 30 }}>
        <Outlet />
      </main>

    </div>
  );
}
