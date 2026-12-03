import { useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../../context/useAuth";
import { authService } from "../../services/auth.service";
import { ApiError } from "../../services/api";

const emptyForm = { currentPassword: "", newPassword: "", confirmPassword: "" };

function errorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) return "Le changement de mot de passe a échoué.";
  if (error.status === 401) return "Le mot de passe actuel est incorrect ou votre session a expiré.";
  if (error.status === 400) return error.message || "Vérifiez les mots de passe saisis.";
  if (error.status === null) return "Impossible de joindre le serveur. Réessayez.";
  return error.message || "Le changement de mot de passe a échoué.";
}

const ChangePassword = () => {
  const [form, setForm] = useState(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionInProgress = useRef(false);
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submissionInProgress.current) return;
    if (!form.currentPassword || !form.newPassword || !form.confirmPassword) {
      toast.error("Veuillez remplir tous les champs.");
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      toast.error("La confirmation du nouveau mot de passe ne correspond pas.");
      return;
    }
    if (Array.from(form.newPassword).length < 8 || new TextEncoder().encode(form.newPassword).length > 72 || !form.newPassword.trim()) {
      toast.error("Le nouveau mot de passe doit contenir au moins 8 caractères et ne pas dépasser la limite autorisée.");
      return;
    }

    submissionInProgress.current = true;
    setIsSubmitting(true);
    try {
      await authService.changePassword(form);
      setForm(emptyForm);
      toast.success("Mot de passe modifié. Veuillez vous reconnecter.");
      logout();
      navigate("/auth/login", { replace: true });
    } catch (error: unknown) {
      toast.error(errorMessage(error));
    } finally {
      submissionInProgress.current = false;
      setIsSubmitting(false);
    }
  };

  const inputClass = "rounded-lg border border-gray-300 px-3 py-2";
  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-4 rounded-xl bg-white p-5 shadow-sm">
      <label className="flex flex-col gap-1 text-sm">Mot de passe actuel
        <input required autoComplete="current-password" type="password" className={inputClass} value={form.currentPassword} onChange={(event) => setForm((value) => ({ ...value, currentPassword: event.target.value }))} />
      </label>
      <label className="flex flex-col gap-1 text-sm">Nouveau mot de passe
        <input required autoComplete="new-password" type="password" className={inputClass} value={form.newPassword} onChange={(event) => setForm((value) => ({ ...value, newPassword: event.target.value }))} />
      </label>
      <label className="flex flex-col gap-1 text-sm">Confirmer le nouveau mot de passe
        <input required autoComplete="new-password" type="password" className={inputClass} value={form.confirmPassword} onChange={(event) => setForm((value) => ({ ...value, confirmPassword: event.target.value }))} />
      </label>
      <p className="text-sm text-gray-500">Après modification, cette session sera fermée et vous devrez vous reconnecter.</p>
      <button type="submit" disabled={isSubmitting} className="rounded-lg bg-[#0B6B78] px-4 py-2 font-semibold text-white disabled:opacity-60">
        {isSubmitting ? "Modification…" : "Modifier le mot de passe"}
      </button>
    </form>
  );
};

export default ChangePassword;
