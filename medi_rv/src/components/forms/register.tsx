import {
  ArrowRight,
  Eye,
  EyeClosed,
  Lock,
  Mail,
  Phone,
  User,
} from "lucide-react";
import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../../context/useAuth";
import { ApiError } from "../../services/api";

export type registerProps = {
  email: string;
  password: string;
  lastName: string;
  firstName: string;
  confirmPassword: string;
  phone: string;
  gender: string;
};

function getRegistrationErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return "Une erreur inattendue est survenue. Veuillez réessayer.";
  }
  if (error.status === 400) {
    return "Veuillez vérifier les informations saisies.";
  }
  if (error.status === 409) {
    return "Cette adresse email est déjà utilisée.";
  }
  if (error.status === 429) {
    return "Trop de tentatives. Veuillez patienter avant de réessayer.";
  }
  if (error.status === null) {
    return "Impossible de contacter le serveur. Réessayez.";
  }
  if (error.status >= 500) {
    return "Une erreur serveur est survenue. Veuillez réessayer plus tard.";
  }
  return "L'inscription a échoué. Veuillez réessayer.";
}

const RegisterForm = () => {
  const navigate = useNavigate();
  const { register: createPatientAccount } = useAuth();
  const [viewPassword, setViewPassword] = useState(false);
  const [register, setRegister] = useState<registerProps>({
    email: "",
    password: "",
    confirmPassword: "",
    firstName: "",
    lastName: "",
    phone: "",
    gender: "",
  });
  const [acceptedConditions, setAcceptedConditions] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionInProgress = useRef(false);

  const handleViewPassword = () => {
    setViewPassword(!viewPassword);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setRegister((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (submissionInProgress.current) return;

    const email = register.email.trim().toLowerCase();
    if (!register.firstName.trim() || !register.lastName.trim() || !email || !register.phone.trim() || !register.password || !register.confirmPassword) {
      toast.warning("Veuillez remplir tous les champs obligatoires.");
      return;
    }
    if (register.firstName.length > 100 || register.lastName.length > 100) {
      toast.warning("Le prénom et le nom ne doivent pas dépasser 100 caractères.");
      return;
    }
    if (
      email.length > 150 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      toast.warning("Saisissez une adresse email valide de 150 caractères maximum.");
      return;
    }
    if (register.phone.length > 12) {
      toast.warning("Le numéro de téléphone ne doit pas dépasser 12 caractères.");
      return;
    }
    if (Array.from(register.password).length < 8) {
      toast.warning("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (new TextEncoder().encode(register.password).length > 72) {
      toast.warning("Le mot de passe dépasse la limite acceptée par le serveur.");
      return;
    }
    if (
      register.gender !== "" &&
      register.gender !== "male" &&
      register.gender !== "female"
    ) {
      toast.warning("La civilité sélectionnée n'est pas valide.");
      return;
    }
    if (register.password !== register.confirmPassword) {
      toast.warning("Les mots de passe ne correspondent pas.");
      return;
    }
    if (!acceptedConditions) {
      toast.warning("Veuillez accepter les conditions d'utilisation.");
      return;
    }

    submissionInProgress.current = true;
    setIsSubmitting(true);
    try {
      await createPatientAccount({
        firstName: register.firstName,
        lastName: register.lastName,
        email,
        password: register.password,
        phone: register.phone,
        ...(register.gender === "male" || register.gender === "female"
          ? { gender: register.gender }
          : {}),
      });
      toast.success("Votre compte a été créé avec succès.");
      navigate("/auth/login", { replace: true });
    } catch (error: unknown) {
      toast.error(getRegistrationErrorMessage(error));
    } finally {
      submissionInProgress.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <form
      className="flex flex-col justify-between gap-4 font-semibold mt-3 mb-5 "
      onSubmit={handleSubmit}
      noValidate
    >
      <div className="flex flex-col gap-4 md:justify-between md:flex-row">
        <div className="flex flex-col space-y-2">
          <label htmlFor="gender">Civilité</label>
          <select
            name="gender"
            id="gender"
            value={register.gender}
            onChange={handleChange}
            className="rounded-lg border bg-gray-200 border-gray-400 p-2"
          >
            <option value="">-</option>
            <option value="male">Mr</option>
            <option value="female">Mme</option>
          </select>
        </div>
        <div className="md:w-1/2 flex flex-col space-y-2">
          <label htmlFor="firstName">Prénom</label>
          <div className="flex justify-between p-2 gap-3 rounded-lg border bg-gray-200 border-gray-400 ">
            <User className="text-gray-600/80" />
            <input
              type="text"
              placeholder="Anna"
              name="firstName"
              value={register.firstName}
              onChange={handleChange}
              className="flex-1 outline-0"
              required
              minLength={1}
              maxLength={100}
            />
          </div>
        </div>
        <div className="md:w-1/3 flex flex-col space-y-2">
          <label htmlFor="lastName">Nom</label>

          <div className="flex justify-between p-2 gap-3 rounded-lg border bg-gray-200 border-gray-400">  
            <User className="text-gray-600/80" />
            <input
              className="flex-1 outline-0"
              type="text"
              placeholder="Niang"
              name="lastName"
              value={register.lastName}
              onChange={handleChange}
              required
              minLength={1}
              maxLength={100}
            />
          </div>
        </div>
      </div>
      <label htmlFor="email">Adresse email</label>
      <div className="flex justify-between gap-3 p-2 rounded-lg border bg-gray-200 border-gray-400">
        <Mail className="text-gray-600/80" />
        <input
          type="email"
          className="flex-1 outline-0"
          placeholder="vous@example.com"
          value={register.email}
          name="email"
          onChange={handleChange}
          required
          maxLength={150}
        />
      </div>
      <label htmlFor="phone">Téléphone</label>
      <div className="flex justify-between p-2 gap-3 rounded-lg border bg-gray-200 border-gray-400">
        <Phone className="text-gray-600/80" />
        <input
          className="flex-1 outline-0"
          type="tel"
          name="phone"
          id="phone"
          placeholder="771234567"
          value={register.phone}
          onChange={handleChange}
          required
          minLength={1}
          maxLength={12}
        />
      </div>
      <label htmlFor="password">Mot de passe</label>

      <div className="flex justify-between p-2 gap-3 rounded-lg border bg-gray-200 border-gray-400">
        <Lock className="text-gray-600/80" />
        <input
          type={viewPassword ? "text" : "password"}
          className="flex-1 outline-0"
          placeholder="8 caractéres minimum"
          name="password"
          value={register.password}
          onChange={handleChange}
          required
          minLength={8}
        />
        {viewPassword ? (
          <Eye onClick={handleViewPassword} className="text-gray-600/80" />
        ) : (
          <EyeClosed
            onClick={handleViewPassword}
            className="text-gray-600/80"
          />
        )}
      </div>
      <label htmlFor="confirmPassword">Confirmer le mot de passe</label>

      <div className="flex justify-between p-2 gap-3 rounded-lg border bg-gray-200 border-gray-400">
        <Lock className="text-gray-600/80" />
        <input
          type={viewPassword ? "text" : "password"}
          className="flex-1 outline-0"
          placeholder="8 caractéres minimum"
          name="confirmPassword"
          value={register.confirmPassword}
          onChange={handleChange}
          required
        />
        {viewPassword ? (
          <Eye onClick={handleViewPassword} className="text-gray-600/80" />
        ) : (
          <EyeClosed
            onClick={handleViewPassword}
            className="text-gray-600/80"
          />
        )}
      </div>
      <div className="flex justify-between items-center">
        <div className="flex gap-2 items-center text-gray-500">
          <input
            type="checkbox"
            name="acceptConditon"
            id="acceptConditon"
            checked={acceptedConditions}
            onChange={(e) => setAcceptedConditions(e.target.checked)}
          />
          <label htmlFor="acceptConditon">
            J'accepte les{" "}
            <Link to={"/cgu"} className="text-[#0B6B78] hover:underline">
              conditions d'utilisation
            </Link>{" "}
            et de{" "}
            <Link
              to={"/confidentialite"}
              className="text-[#0B6B78] hover:underline"
            >
              Confidentialité
            </Link>{" "}
          </label>
        </div>
      </div>
      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex justify-center items-center p-2 rounded-2xl bg-[#0B6B78] gap-3 text-white hover:bg-[#08555f] duration-150 ease-in transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Création du compte…" : "Créer mon compte"}
        {!isSubmitting && <ArrowRight />}
      </button>
    </form>
  );
};

export default RegisterForm;
