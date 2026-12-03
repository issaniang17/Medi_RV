import { ArrowRight, Eye, EyeClosed, Lock, Mail } from "lucide-react";
import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../../context/useAuth";
import { ApiError } from "../../services/api";

type LoginFormState = {
  email: string;
  password: string;
  remember: boolean;
};

function getLoginErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return "Une erreur inattendue est survenue. Veuillez réessayer.";
  }
  if (error.status === 400) {
    return "Les informations de connexion sont invalides. Vérifiez votre adresse email.";
  }
  if (error.status === 401) {
    return "Adresse email ou mot de passe incorrect.";
  }
  if (error.status === 403) {
    return "Ce compte n'est pas autorisé à accéder à cet espace.";
  }
  if (error.status === 429) {
    return "Trop de tentatives. Veuillez patienter avant de réessayer.";
  }
  if (error.status === null) {
    return "Impossible de joindre le serveur MediRDV. Vérifiez votre connexion.";
  }
  if (error.status >= 500) {
    return "Le service est temporairement indisponible. Veuillez réessayer plus tard.";
  }
  return "La connexion a échoué. Veuillez réessayer.";
}

const LoginForm = () => {
  const navigate = useNavigate();
  const { login: authenticate } = useAuth();
  const [viewPassword, setViewPassword] = useState(false);
  const [login, setLogin] = useState<LoginFormState>({
    email: "",
    password: "",
    remember: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionInProgress = useRef(false);

  const handleViewPassword = () => {
    setViewPassword(!viewPassword);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === "remember") {
      setLogin((prev) => ({ ...prev, remember: e.target.checked }));
    } else {
      setLogin((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submissionInProgress.current) return;

    const email = login.email.trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Saisissez une adresse email valide.");
      return;
    }
    if (login.password.length === 0) {
      toast.error("Saisissez votre mot de passe.");
      return;
    }

    submissionInProgress.current = true;
    setIsSubmitting(true);
    try {
      const user = await authenticate({ email, password: login.password });

      if (user.role === "patient") {
        navigate("/auth/me/", { replace: true });
      } else if (user.role === "admin") {
        navigate("/admin", { replace: true });
      } else if (user.doctorStatus === "approved") {
        navigate("/doctor/dashboard/", { replace: true });
      } else if (user.doctorStatus === "pending") {
        toast.error(
          "Votre candidature est en attente d'approbation. Vous serez informé lorsqu'elle sera traitée.",
        );
      } else if (user.doctorStatus === "rejected") {
        toast.error(
          "Votre candidature a été refusée. L'accès à l'espace médecin n'est pas disponible.",
        );
      } else {
        toast.error(
          "Le statut de votre profil médecin ne permet pas la connexion à cet espace.",
        );
      }
    } catch (error: unknown) {
      toast.error(getLoginErrorMessage(error));
    } finally {
      submissionInProgress.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <form
      className="flex flex-col justify-between gap-4 font-semibold mt-3 mb-5 "
      onSubmit={handleSubmit}
    >
      <label htmlFor="email">Adresse email</label>
      <div className="flex justify-between gap-3 p-2 rounded-lg border bg-gray-200 border-gray-400">
        <Mail className="text-gray-600/80" />
        <input
          id="email"
          type="email"
          className="flex-1 outline-0"
          placeholder="vous@example.com"
          value={login.email}
          name="email"
          autoComplete="username"
          required
          onChange={handleChange}
        />
      </div>
      <label htmlFor="password">Mot de passe</label>

      <div className="flex justify-between p-2 gap-3 rounded-lg border bg-gray-200 border-gray-400">
        <Lock className="text-gray-600/80" />
        <input
          id="password"
          type={viewPassword ? "text" : "password"}
          className="flex-1 outline-0"
          placeholder="votre mot de passe"
          name="password"
          value={login.password}
          autoComplete="current-password"
          required
          onChange={handleChange}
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
      <div className="flex justify-between flex-col md:flex-row gap-2 items-center">
        <div className="flex gap-2 items-center text-gray-500">
          <input
            type="checkbox"
            name="remember"
            id="remember"
            checked={login.remember}
            onChange={handleChange}
          />
          <label htmlFor="remember">Se souvenir de moi</label>
        </div>
        <Link to={"/auth/change-password/"} className="text-[#0B6B78]">
          Mot de passe oublié ?
        </Link>
      </div>
      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex justify-center items-center p-2 rounded-2xl bg-[#0B6B78] gap-3 text-white hover:bg-[#08555f] duration-150 ease-in transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Connexion en cours…" : "Se connecter"}
        {!isSubmitting && <ArrowRight />}
      </button>
    </form>
  );
};

export default LoginForm;
