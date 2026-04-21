// src/layout/DashboardLayout.tsx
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

          <h2>Controlcaire</h2>

          {user && (
            <div className="topbar-user">
              <span className="topbar-username">
                {user.username}
              </span>

              <span className="topbar-role">
                {user.role}
              </span>

              <button className="topbar-logout" onClick={logout}>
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
