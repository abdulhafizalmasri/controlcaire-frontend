import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/dashboard/Dashboard";
import { AuthProvider, useAuth } from "./auth/AuthContext";
import DashboardLayout from "./layout/DashboardLayout";
import DispenseHistory from "./pages/DispenseHistory";
import PrescriptionsPage from "./pages/PrescriptionsPage";
import InventoryIntelligencePage from "./pages/inventory-intelligence/InventoryIntelligencePage";
import type { ReactNode } from "react";

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return user ? children : <Navigate to="/login" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/prescriptions" element={<PrescriptionsPage />} />
        <Route
  path="/inventory-intelligence"
  element={<InventoryIntelligencePage />}
/>
        <Route path="/inventory" element={<h2>Inventory Page</h2>} />
        <Route path="/reports" element={<h2>Reports Page</h2>} />
        <Route path="/dispense-corrections" element={<h2>Dispense Corrections</h2>} />
        <Route path="/chain-integrity" element={<h2>Chain Integrity</h2>} />
        <Route path="/audit" element={<h2>Audit Logs</h2>} />
        <Route path="/dispense-history" element={<DispenseHistory />} />

      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}


export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
