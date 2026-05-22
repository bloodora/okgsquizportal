import { Navigate } from "react-router-dom";
import { useAuthStore } from "../lib/store";

export default function DashboardRedirect() {
  const { user } = useAuthStore();
  
  if (!user) return <Navigate to="/login" replace />;
  
  switch (user.role) {
    case "super_admin":
      return <Navigate to="/dashboard/super-admin" replace />;
    case "admin":
      return <Navigate to="/dashboard/admin" replace />;
    case "teacher":
      return <Navigate to="/dashboard/teacher" replace />;
    case "student":
      return <Navigate to="/dashboard/student" replace />;
    default:
      return <Navigate to="/login" replace />;
  }
}
