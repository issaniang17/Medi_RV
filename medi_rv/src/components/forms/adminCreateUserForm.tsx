import { useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { adminService } from "../../services/admin.service";
import { ApiError } from "../../services/api";
import type { AdminCreateUserPayload } from "../../types/admin";
import type { UserRole } from "../../types/auth";

type UserGender = "male" | "female";

type FormState = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
  gender: "" | UserGender;
  role: UserRole;
  specialty: string;
  professionalNumber: string;
  address: string;
  city: string;
  establishmentName: string;
};

const emptyForm: FormState = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  phone: "",
  gender: "",
  role: "patient",
  specialty: "",
  professionalNumber: "",
  address: "",
  city: "",
  establishmentName: "",
};

function getErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) return "La création du compte a échoué.";
  if (error.status === 401) return "Votre session a expiré. Reconnectez-vous.";
  if (error.status === 403) return "Cette action est réservée aux administrateurs.";
  if (error.status === 409) return error.message || "Cet email ou numéro professionnel est déjà utilisé.";
  if (error.status === 400) return error.message || "Vérifiez les informations saisies.";
  if (error.status === null) return "Impossible de contacter le serveur. Réessayez.";
  return error.message || "La création du compte a échoué.";
}

const AdminCreateUserForm = () => {
  const [form, setForm] = useState<FormState>(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionInProgress = useRef(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submissionInProgress.current) return;

    const email = form.email.trim().toLowerCase();
    if (!form.firstName.trim() || !form.lastName.trim() || !form.phone.trim() || !email || !form.password) {
      toast.error("Veuillez remplir tous les champs obligatoires.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Saisissez une adresse email valide.");
      return;
    }
    if (Array.from(form.password).length < 8 || new TextEncoder().encode(form.password).length > 72) {
      toast.error("Le mot de passe doit contenir au moins 8 caractères et respecter la limite de sécurité.");
      return;
    }
    if (form.role === "doctor" && [form.specialty, form.professionalNumber, form.address, form.city, form.establishmentName].some((value) => !value.trim())) {
      toast.error("Complétez les informations professionnelles du médecin.");
      return;
    }

    const payload: AdminCreateUserPayload = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email,
      password: form.password,
      phone: form.phone.trim(),
      role: form.role,
      ...(form.gender ? { gender: form.gender } : {}),
      ...(form.role === "doctor" ? {
        specialty: form.specialty.trim(),
        professionalNumber: form.professionalNumber.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        establishmentName: form.establishmentName.trim(),
      } : {}),
    };

    submissionInProgress.current = true;
    setIsSubmitting(true);
    try {
      await adminService.createUser(payload);
      toast.success(form.role === "doctor"
        ? "Le compte médecin a été créé. Son profil est en attente de validation."
        : "Le compte a été créé avec succès.");
      setForm(emptyForm);
    } catch (error: unknown) {
      toast.error(getErrorMessage(error));
    } finally {
      submissionInProgress.current = false;
      setIsSubmitting(false);
    }
  };

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const inputClass = "rounded-lg border border-gray-300 px-3 py-2";

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-4 rounded-xl bg-white p-5 shadow-sm md:grid-cols-2">
      <h3 className="text-lg font-semibold md:col-span-2">Créer un compte</h3>
      <label className="flex flex-col gap-1 text-sm">Rôle
        <select className={inputClass} value={form.role} onChange={(event) => update("role", event.target.value as UserRole)}>
          <option value="patient">Patient</option>
          <option value="doctor">Médecin</option>
          <option value="admin">Administrateur</option>
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm">Civilité (facultatif)
        <select className={inputClass} value={form.gender} onChange={(event) => update("gender", event.target.value as FormState["gender"])}>
          <option value="">Non renseignée</option>
          <option value="male">M.</option>
          <option value="female">Mme</option>
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm">Prénom<input required maxLength={100} className={inputClass} value={form.firstName} onChange={(event) => update("firstName", event.target.value)} /></label>
      <label className="flex flex-col gap-1 text-sm">Nom<input required maxLength={100} className={inputClass} value={form.lastName} onChange={(event) => update("lastName", event.target.value)} /></label>
      <label className="flex flex-col gap-1 text-sm">Email<input required type="email" maxLength={150} className={inputClass} value={form.email} onChange={(event) => update("email", event.target.value)} /></label>
      <label className="flex flex-col gap-1 text-sm">Téléphone<input required maxLength={30} className={inputClass} value={form.phone} onChange={(event) => update("phone", event.target.value)} /></label>
      <label className="flex flex-col gap-1 text-sm md:col-span-2">Mot de passe temporaire<input required type="password" autoComplete="new-password" className={inputClass} value={form.password} onChange={(event) => update("password", event.target.value)} /></label>

      {form.role === "doctor" && <>
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900 md:col-span-2" role="status">Le profil médecin sera créé avec le statut « en attente ». Il devra être approuvé avant l’accès à l’espace médecin.</p>
        <label className="flex flex-col gap-1 text-sm">Spécialité<input required maxLength={100} className={inputClass} value={form.specialty} onChange={(event) => update("specialty", event.target.value)} /></label>
        <label className="flex flex-col gap-1 text-sm">Numéro professionnel<input required maxLength={100} className={inputClass} value={form.professionalNumber} onChange={(event) => update("professionalNumber", event.target.value)} /></label>
        <label className="flex flex-col gap-1 text-sm">Adresse<input required maxLength={255} className={inputClass} value={form.address} onChange={(event) => update("address", event.target.value)} /></label>
        <label className="flex flex-col gap-1 text-sm">Ville<input required maxLength={100} className={inputClass} value={form.city} onChange={(event) => update("city", event.target.value)} /></label>
        <label className="flex flex-col gap-1 text-sm md:col-span-2">Établissement<input required maxLength={150} className={inputClass} value={form.establishmentName} onChange={(event) => update("establishmentName", event.target.value)} /></label>
      </>}

      <button type="submit" disabled={isSubmitting} className="rounded-lg bg-[#0B6B78] px-4 py-2 font-semibold text-white disabled:opacity-60 md:col-span-2">
        {isSubmitting ? "Création…" : "Créer le compte"}
      </button>
    </form>
  );
};

export default AdminCreateUserForm;
