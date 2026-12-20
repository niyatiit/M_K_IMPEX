import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import LoadingSpinner from "./LoadingSpinner";

export default function ProtectedRoute({ children, mainOnly = false }) {
  const { isAuthenticated, isMainAdmin, checking } = useAuth();
  const location = useLocation();

  if (checking) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner
          label="Verifying session..."
          hint="Connecting to the live M K IMPEX server."
        />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (mainOnly && !isMainAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
