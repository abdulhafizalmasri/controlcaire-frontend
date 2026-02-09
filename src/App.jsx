import PrescriptionDetails from "./pages/PrescriptionDetails";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import RequireAuth from "./auth/RequireAuth";
import RoleRoute from "./auth/RoleRoute";
import UserApprovalPage from "./pages/UserApprovalPage";
import PrescriptionsPage from "./pages/PrescriptionsPage";
import InventoryPage from "./pages/inventory/InventoryPage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import NotFound from "./pages/NotFound";

import DashboardLayout from "./layout/DashboardLayout";

const Placeholder = ({ title }) => <h2>{title}</h2>;

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>

          {/* ===================== */}
          {/* Public Routes */}
          {/* ===================== */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* ===================== */}
          {/* Protected Routes */}
          {/* ===================== */}
          <Route element={<RequireAuth />}>
            <Route element={<DashboardLayout />}>

              {/* Accessible to BOTH roles */}
              <Route path="/" element={<Dashboard />} />
              <Route
  path="/prescriptions/:id"
  element={
    <RoleRoute allow={["Pharmacist", "MOPH_Auditor"]}>
      <PrescriptionDetails />
    </RoleRoute>
  }
/>
           
              {/* Pharmacist ONLY */}
              <Route
                path="/prescriptions"
                element={
                  <RoleRoute allow={["Pharmacist"]}>
                    <PrescriptionsPage />
                  </RoleRoute>
                }
              />

              <Route
                path="/dispense"
                element={
                  <RoleRoute allow={["Pharmacist"]}>
                    <Placeholder title="Dispense" />
                  </RoleRoute>
                }
              />

              <Route
                path="/inventory"
                element={
                  <RoleRoute allow={["Pharmacist"]}>
                    <InventoryPage />
                  </RoleRoute>
                }
              />

              <Route
                path="/reports"
                element={
                  <RoleRoute allow={["Pharmacist"]}>
                    <Placeholder title="Reports" />
                  </RoleRoute>
                }
              />

              {/* MOPH AUDITOR ONLY */}
<Route
  path="/users-approval"
  element={
    <RoleRoute allow={["MOPH_Auditor"]}>
      <UserApprovalPage />
    </RoleRoute>
  }
/>

              <Route
                path="/audit"
                element={
                  <RoleRoute allow={["MOPH_Auditor"]}>
                    <Placeholder title="Audit Logs" />
                  </RoleRoute>
                }
              />

            </Route>
          </Route>

          {/* ===================== */}
          {/* Fallback */}
          {/* ===================== */}
          <Route path="*" element={<NotFound />} />

        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
