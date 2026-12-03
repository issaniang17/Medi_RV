import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import type { DoctorRegister } from "../../types/doctor";
import { Link, useNavigate } from "react-router-dom";
import { Stethoscope } from "lucide-react";
import { toast } from "sonner";
import { ApiError } from "../../services/api";
import { authService } from "../../services/auth.service";

function getApplicationErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return "Une erreur inattendue est survenue. Veuillez réessayer.";
  }
  if (error.status === 400) {
    return "Veuillez vérifier les informations saisies.";
  }
  if (error.status === 409) {
    return "Cette adresse email ou ce numéro professionnel est déjà utilisé.";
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
  return "La candidature n'a pas pu être transmise. Veuillez réessayer.";
}

const DoctorRegisterForm = ({ style }: { style?: string }) => {
  const navigate = useNavigate();
  const [doctorForm, setDoctorForm] = useState<DoctorRegister>({
    address: "",
    city: "",
    phone: "",
    email: "",
    firstName: "",
    gender: "",
    lastName: "",
    order_number: "",
    password: "",
    speciality: "",
    etablissement_name: "",
  });
  const handleChange = (
    e: ChangeEvent<HTMLSelectElement | HTMLInputElement>,
  ) => {
    const { name, value } = e.target;
    setDoctorForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedConditions, setAcceptedConditions] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionInProgress = useRef(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (submissionInProgress.current) return;

    const email = doctorForm.email.trim().toLowerCase();
    const requiredValues = [
      doctorForm.firstName.trim(),
      doctorForm.lastName.trim(),
      email,
      doctorForm.phone.trim(),
      doctorForm.speciality.trim(),
      doctorForm.order_number.trim(),
      doctorForm.address.trim(),
      doctorForm.city.trim(),
      doctorForm.etablissement_name.trim(),
    ];
    if (requiredValues.some((value) => !value) || !doctorForm.password || !confirmPassword) {
      toast.warning("Veuillez remplir tous les champs obligatoires.");
      return;
    }
    if (
      doctorForm.firstName.length > 100 ||
      doctorForm.lastName.length > 100 ||
      email.length > 150 ||
      doctorForm.phone.trim().length > 30 ||
      doctorForm.speciality.trim().length > 100 ||
      doctorForm.order_number.trim().length > 100 ||
      doctorForm.address.trim().length > 255 ||
      doctorForm.city.trim().length > 100 ||
      doctorForm.etablissement_name.trim().length > 150
    ) {
      toast.warning("Un ou plusieurs champs dépassent la longueur autorisée.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.warning("Saisissez une adresse email valide.");
      return;
    }
    if (Array.from(doctorForm.password).length < 8 || /^\s*$/u.test(doctorForm.password)) {
      toast.warning("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (new TextEncoder().encode(doctorForm.password).length > 72) {
      toast.warning("Le mot de passe dépasse la limite acceptée par le serveur.");
      return;
    }
    if (doctorForm.gender !== "" && doctorForm.gender !== "male" && doctorForm.gender !== "female") {
      toast.warning("La civilité sélectionnée n'est pas valide.");
      return;
    }
    if (doctorForm.password !== confirmPassword) {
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
      await authService.submitDoctorApplication({
        firstName: doctorForm.firstName,
        lastName: doctorForm.lastName,
        email,
        password: doctorForm.password,
        phone: doctorForm.phone,
        ...(doctorForm.gender === "male" || doctorForm.gender === "female"
          ? { gender: doctorForm.gender }
          : {}),
        specialty: doctorForm.speciality,
        professionalNumber: doctorForm.order_number,
        address: doctorForm.address,
        city: doctorForm.city,
        establishmentName: doctorForm.etablissement_name,
      });
      toast.success(
        "Votre candidature a été transmise. Votre compte devra être approuvé avant tout accès aux fonctionnalités médecin.",
      );
      navigate("/auth/login", { replace: true });
    } catch (error: unknown) {
      toast.error(getApplicationErrorMessage(error));
    } finally {
      submissionInProgress.current = false;
      setIsSubmitting(false);
    }
  };
  return (
    <form
      className={`${style} flex flex-col justify-center gap-5 px-3 py-5 rounded-2xl shadow-sm/40`}
      onSubmit={handleSubmit}
      noValidate
    >
      <label htmlFor="name">
        {" "}
        Nom et Prénom <span className="text-red-500">*</span>
      </label>
      <div className="flex flex-col justify-evenly  gap-3 md:flex-row">
        <select
          name="gender"
          id="gender"
          value={doctorForm.gender}
          onChange={handleChange}
          className="rounded-full  outline-[#0b6b78b6] outline-1 "
        >
          <option value="">-</option>
          <option value="male">M.</option>
          <option value="female">Mme</option>
        </select>
        <input
          type="text"
          placeholder="Nom"
          name="lastName"
          value={doctorForm.lastName}
          onChange={handleChange}
          className="rounded-full  outline-[#0b6b78b6] outline-1 p-2"
          minLength={1}
          maxLength={100}
          required
        />
        <input
          className="rounded-full  outline-[#0b6b78b6] outline-1 p-2"
          type="text"
          placeholder="Prénom"
          name="firstName"
          value={doctorForm.firstName}
          onChange={handleChange}
          minLength={1}
          maxLength={100}
          required
        />
      </div>
      <div className="flex flex-col md:flex-row md:justify-between gap-2">
        <div className="flex flex-col gap-2 w-full md:w-1/2">
          <label htmlFor="email">
            Email <span className="text-red-500">*</span>
          </label>
          <input
            className="rounded-full  outline-[#0b6b78b6] outline-1 p-2"
            type="email"
            value={doctorForm.email}
            name="email"
            onChange={handleChange}
            placeholder="email@example.com"
            maxLength={150}
            required
          />
        </div>
        <div className="flex flex-col gap-2 w-full md:w-1/2">
          <label htmlFor="phone">
            Téléphone <span className="text-red-500">*</span>
          </label>
          <input
            className="rounded-full  outline-[#0b6b78b6] outline-1 p-2"
            type="tel"
            value={doctorForm.phone}
            name="phone"
            onChange={handleChange}
            placeholder="XX XXX XX XX"
            maxLength={30}
            required
          />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="password">
          Mot de passe <span className="text-red-500">*</span>
        </label>
        <input
          className="rounded-full  outline-[#0b6b78b6] outline-1 p-2"
          type="password"
          value={doctorForm.password}
          name="password"
          onChange={handleChange}
          placeholder="Min. 8 caractéres"
          minLength={8}
          required
        />
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="confirmPassword">
          Confirmer le mot de passe <span className="text-red-500">*</span>
        </label>
        <input
          id="confirmPassword"
          className="rounded-full outline-[#0b6b78b6] outline-1 p-2"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Confirmez votre mot de passe"
          required
        />
      </div>
      <div className="flex flex-col md:flex-row md:justify-between gap-2">
        <div className="flex flex-col gap-2 w-full md:w-1/2">
          <label htmlFor="address">
            Adresse <span className="text-red-500">*</span>
          </label>
          <input
            className="rounded-full  outline-[#0b6b78b6] outline-1 p-2"
            type="text"
            value={doctorForm.address}
            name="address"
            onChange={handleChange}
            placeholder="Tapez votre adresse"
            maxLength={255}
            required
          />
        </div>
        <div className="flex flex-col gap-2 w-full md:w-1/2">
          <label htmlFor="city">
            Ville <span className="text-red-500">*</span>
          </label>
          <input
            className="rounded-full  outline-[#0b6b78b6] outline-1 p-2"
            type="text"
            value={doctorForm.city}
            name="city"
            onChange={handleChange}
            placeholder="Ex: Dakar"
            maxLength={100}
            required
          />
        </div>
      </div>
      <div className="flex flex-col md:flex-row md:justify-between gap-2">
        <div className="flex flex-col gap-2 w-full md:w-1/2">
          <label htmlFor="speciality">
            Spécialité <span className="text-red-500">*</span>
          </label>
          <input
            className="rounded-full  outline-[#0b6b78b6] outline-1 p-2"
            type="text"
            value={doctorForm.speciality}
            name="speciality"
            onChange={handleChange}
            placeholder="Ex: Dentiste"
            maxLength={100}
            required
          />
        </div>
        <div className="flex flex-col gap-2 w-full md:w-1/2">
          <label htmlFor="order_number">
            Numéro ONMS <span className="text-red-500">*</span>
          </label>
          <input
            className="rounded-full  outline-[#0b6b78b6] outline-1 p-2"
            type="text"
            value={doctorForm.order_number}
            name="order_number"
            onChange={handleChange}
            placeholder="Numéro ONMS"
            maxLength={100}
            required
          />
        </div>
      </div>
      <div className="flex flex-col gap-2 w-full md:w-1/2">
          <label htmlFor="etablissement_name">
            Etalissement <span className="text-red-500">*</span>
          </label>
          <input
            className="rounded-full  outline-[#0b6b78b6] outline-1 p-2"
            type="text"
            value={doctorForm.etablissement_name}
            name="etablissement_name"
            onChange={handleChange}
            placeholder="Donnez le nom de votre etablisement"
            maxLength={150}
            required
          />
        </div>
      <div className="space-x-3 text-gray-500">
        <input
          type="checkbox"
          name="condition"
          id="condition"
          checked={acceptedConditions}
          onChange={(e) => setAcceptedConditions(e.target.checked)}
        />
        <label htmlFor="condition">
          J'accepte les{" "}
          <Link
            className="text-[#0B6B78] hover:underline font-semibold"
            to={"/cgu"}
          >
            CGU
          </Link>{" "}
          et la
          <Link
            className="text-[#0B6B78] hover:underline font-semibold"
            to={"/confidentialite"}
          >
            {" "}
            politique de confidentialité
          </Link>
        </label>
      </div>
      <div className="bg-[#E0F2F4] rounded-2xl p-3 flex gap-3 items-center">
        <Stethoscope size={15} color="#0B6B78" className="shrink-0" />
        <p className="text-gray-500">
          Pour garantir la qualité du service,{" "}
          <span className="text-[#0B6B78] font-semibold">MediRV</span> vous
          contactera afin de vérifier que vous êtes bien un médecin.
        </p>
      </div>
      <div className="flex flex-col justify-evenly gap-3 items-center text-gray-500">
        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-[#0B6B78] p-3 text-white font-semibold rounded-lg disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Envoi de la candidature…" : "S'inscrire maintenant"}
        </button>
        <Link to={"/"}>Annuler</Link>
        <p>
          Vous êtes déja inscrit ?{" "}
          <Link to={"/auth/login"} className="text-[#0B6B78] font-semibold">
            Se connecter
          </Link>
        </p>
      </div>
    </form>
  );
};

export default DoctorRegisterForm;
