import { LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";

export default function LogoutButton() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/auth/login", { replace: true });
  };

  return (
    <button
      aria-label="Se déconnecter"
      className="cursor-pointer bg-transparent p-0 text-inherit"
      onClick={handleLogout}
      type="button"
    >
      <LogOut />
    </button>
  );
}
