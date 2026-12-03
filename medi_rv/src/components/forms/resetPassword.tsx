import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../../context/useAuth";
import { ApiError } from "../../services/api";
import { authService } from "../../services/auth.service";

const ResetPassword = () => {
  const [token] = useState(() => new URLSearchParams(window.location.search).get("token") ?? "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (token) window.history.replaceState(null, "", window.location.pathname);
  }, [token]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) {
      toast.error("Le lien de réinitialisation est absent ou invalide.");
      return;
    }
    if (!password || !confirmPassword) {
      toast.error("Veuillez remplir tous les champs.");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("La confirmation du nouveau mot de passe ne correspond pas.");
      return;
    }
    if (Array.from(password).length < 8 || new TextEncoder().encode(password).length > 72 || !password.trim()) {
      toast.error("Le mot de passe doit contenir au moins 8 caractères et respecter la limite autorisée.");
      return;
    }

    setIsSubmitting(true);
    try {
      await authService.resetPassword({ token, newPassword: password, confirmPassword });
      setPassword("");
      setConfirmPassword("");
      toast.success("Votre mot de passe a été réinitialisé. Vous pouvez vous connecter.");
      logout();
      navigate("/auth/login", { replace: true });
    } catch (cause: unknown) {
      if (cause instanceof ApiError && (cause.status === 400 || cause.status === 404)) {
        toast.error("Ce lien de réinitialisation est invalide, expiré ou déjà utilisé.");
      } else {
        toast.error("La réinitialisation a échoué. Demandez un nouveau lien puis réessayez.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = "rounded-lg border border-gray-300 px-3 py-2";
  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-4 rounded-xl bg-white p-5 shadow-sm">
      <h2 className="text-xl font-semibold">Choisir un nouveau mot de passe</h2>
      {!token && <p role="alert" className="text-red-700">Le lien ne contient pas de jeton. Demandez un nouveau lien de réinitialisation.</p>}
      <label className="flex flex-col gap-1 text-sm">Nouveau mot de passe
        <input required autoComplete="new-password" type="password" className={inputClass} value={password} onChange={(event) => setPassword(event.target.value)} />
      </label>
      <label className="flex flex-col gap-1 text-sm">Confirmer le nouveau mot de passe
        <input required autoComplete="new-password" type="password" className={inputClass} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
      </label>
      <button type="submit" disabled={isSubmitting || !token} className="rounded-lg bg-[#0B6B78] px-4 py-2 font-semibold text-white disabled:opacity-60">
        {isSubmitting ? "Réinitialisation…" : "Réinitialiser le mot de passe"}
      </button>
    </form>
  );
};

export default ResetPassword;
