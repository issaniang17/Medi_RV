import { Link, Navigate, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import type { DoctorStatus, UserRole } from "../../types/auth";

interface ProtectedRouteProps {
  allowedRoles: readonly UserRole[];
}

function getRoleHome(role: UserRole, doctorStatus: DoctorStatus): string {
  if (role === "patient") return "/auth/me/";
  if (role === "admin") return "/admin";
  return doctorStatus === "approved" ? "/doctor/dashboard/" : "/";
}

function SessionLoading() {
  return (
    
<div className="flex items-center justify-center min-h-screen">
  <div className="relative">
    <div className="relative w-32 h-32">
      <div
        className="absolute w-full h-full rounded-full border-[3px] border-gray-100/10 border-r-[#0B6B78] border-b-[#0B6B78] animate-[spin_3s]"
        
      ></div>

      <div
        className="absolute w-full h-full rounded-full border-[3px] border-gray-100/10 border-t-[#0B6B78] animate-[spin_2s_reverse]"
       
      ></div>
    </div>

    <div
      className="absolute inset-0 bg-linear-to-tr from-[#0ff]/10 via-transparent to-[#0ff]/5 animate-pulse rounded-full blur-sm"
    ></div>
  </div>
</div>

  );
}

function DoctorStatusNotice({ status }: { status: DoctorStatus }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const message =
    status === "pending"
      ? "Votre candidature médecin est en attente d’approbation. L’espace professionnel sera accessible après validation."
      : status === "rejected"
        ? "Votre candidature médecin a été refusée. L’espace professionnel n’est pas accessible."
        : "Le statut de votre profil médecin ne permet pas l’accès à l’espace professionnel.";

  const handleLogout = () => {
    logout();
    navigate("/auth/login", { replace: true });
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-5 bg-[#F4F7F9] p-6 text-center text-[#0D2E35]">
      <h1 className="text-2xl font-semibold">Espace médecin indisponible</h1>
      <p className="max-w-xl">{message}</p>
      <div className="flex flex-wrap justify-center gap-4">
        <Link className="text-[#0B6B78] underline" to="/">
          Retour à l’accueil
        </Link>
        <button
          className="cursor-pointer rounded-lg bg-[#0B6B78] px-4 py-2 text-white"
          onClick={handleLogout}
          type="button"
        >
          Se déconnecter
        </button>
      </div>
    </main>
  );
}

export default function ProtectedRoute({
  allowedRoles,
}: ProtectedRouteProps) {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <SessionLoading />;
  if (!isAuthenticated || !user) {
    return <Navigate to="/auth/login" replace />;
  }
  if (!allowedRoles.includes(user.role)) {
    return (
      <Navigate
        to={getRoleHome(user.role, user.doctorStatus)}
        replace
      />
    );
  }
  if (user.role === "doctor" && user.doctorStatus !== "approved") {
    return <DoctorStatusNotice status={user.doctorStatus} />;
  }

  return <Outlet />;
}
