import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function RequireAuth() {
  const { user, loading } = useAuth();

  // ⏳ Wait until session restoration finishes
  if (loading) {
    return <p>Checking session...</p>;
  }

  // 🔒 Not authenticated
  if (!user) {
    return <Outlet />;
  }

  // ✅ Authenticated
  return <Outlet />;
}
