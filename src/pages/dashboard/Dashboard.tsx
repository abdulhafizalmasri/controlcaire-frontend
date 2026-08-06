import { useAuth } from "../../auth/AuthContext";
import PharmacistDashboard from "./PharmacistDashboard";
import AuditorDashboard from "./AuditorDashboard";

export default function Dashboard() {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  const role = user.role?.toLowerCase();

  if (role.includes("auditor")) {
    return <AuditorDashboard />;
  }

  return <PharmacistDashboard />;
}