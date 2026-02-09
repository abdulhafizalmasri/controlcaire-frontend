import { useAuth } from "../auth/AuthContext";

export default function Dashboard() {
  const { user, logout } = useAuth();
  return <h2>Welcome {user?.username}</h2>;
}
