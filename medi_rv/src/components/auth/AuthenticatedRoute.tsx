import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/useAuth";

export default function AuthenticatedRoute() {
  const { user, isAuthenticated, isLoading } = useAuth();
  if (isLoading) {
    return <main className="p-6 text-center" role="status" aria-live="polite">Vérification de votre session…</main>;
  }
  if (!isAuthenticated || !user) return <Navigate to="/auth/login" replace />;
  return <Outlet />;
}
