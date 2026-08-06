// src/layout/Sidebar.tsx
import { NavLink } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Sidebar() {
  const { user } = useAuth(); // assuming you store user info

  const role = user?.role || "Pharmacist"; // temporary fallback

  const menuByRole: Record<string, { label: string; path: string }[]> = {
    Pharmacist: [
      { label: "Dashboard", path: "/dashboard" },
      { label: "Prescriptions", path: "/prescriptions" },
      { label: "Inventory Intelligence", path: "/inventory-intelligence" },
      { label: "Inventory", path: "/inventory" },
      { label: "Reports", path: "/reports" },
    ],
    MOPH_Auditor: [
      { label: "Dashboard", path: "/dashboard" },
      { label: "Prescriptions", path: "/prescriptions" },
      { label: "Dispense History", path: "/dispense-history" },
      { label: "Dispense Corrections", path: "/dispense-corrections" },
      { label: "Reports", path: "/reports" },
      { label: "Chain Integrity", path: "/chain-integrity" },
      { label: "Audit Logs", path: "/audit" },
    ],
  };

  const items = menuByRole[role] || [];

  return (
    <div className="sidebar">
      <h3 className="sidebar-title">Controlcaire</h3>
      {items.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          {item.label}
        </NavLink>
      ))}
    </div>
  );
}
