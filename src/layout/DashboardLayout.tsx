import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import { useAuth } from "../auth/AuthContext";
import "./layout.css";

export default function DashboardLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="layout-container">
      <Sidebar />

      <div className="layout-content">
        <div className="topbar">
          <div>
            <h2 className="topbar-title">ControlCaire</h2>
            <p className="topbar-subtitle">
              Smart Pharmacy Monitoring Platform
            </p>
          </div>

          {user && (
            <div className="topbar-user">
              <div className="topbar-user-info">
                <span className="topbar-username">
                  {user.username}
                </span>

                <span className="topbar-role">
                  {user.role}
                </span>
              </div>

              <button
                className="topbar-logout"
                onClick={logout}
              >
                Logout
              </button>
            </div>
          )}
        </div>

        <div className="page-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}