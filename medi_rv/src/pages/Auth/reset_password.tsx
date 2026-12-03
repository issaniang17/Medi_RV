import { ArrowLeft, ArrowRight, Mail, Shield } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { authService } from "../../services/auth.service";
import { ApiError } from "../../services/api";

const ResetPasswordRequest = () => {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage(null);
    setError(null);
    setIsSubmitting(true);
    try {
      const response = await authService.requestPasswordReset(email);
      setMessage(response.message);
    } catch (cause: unknown) {
      if (cause instanceof ApiError && cause.status === 503) {
        setError("La réinitialisation est temporairement indisponible. Réessayez plus tard.");
      } else if (cause instanceof ApiError && cause.status === 429) {
        setError("Trop de demandes. Veuillez patienter avant de réessayer.");
      } else {
        setError("La demande n’a pas pu être traitée. Réessayez plus tard.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex w-[80%] flex-col gap-5 rounded-2xl px-3 py-5 shadow-sm/40">
      <Link to="/auth/login" className="flex items-center gap-1 text-gray-500 duration-300 hover:text-black">
        <ArrowLeft size={15} /> Retour à la connexion
      </Link>
      <div className="space-y-3">
        <h2 className="text-3xl font-bold">Mot de passe oublié ?</h2>
        <p className="text-gray-500">Saisissez votre adresse email pour demander un lien de réinitialisation.</p>
      </div>
      {message && <p role="status" className="rounded-lg bg-green-50 p-3 text-green-800">{message}</p>}
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">{error}</p>}
      <form className="flex flex-col justify-between gap-4 font-semibold" onSubmit={handleSubmit}>
        <label htmlFor="email">Adresse email</label>
        <div className="flex justify-between gap-3 rounded-lg border border-gray-400 bg-gray-200 p-2">
          <Mail className="text-gray-600/80" />
          <input id="email" name="email" value={email} onChange={(event) => setEmail(event.target.value)} type="email" className="flex-1 outline-0" placeholder="votre adresse email" required maxLength={150} />
        </div>
        <button type="submit" disabled={isSubmitting} className="inline-flex cursor-pointer items-center justify-center gap-3 rounded-2xl bg-[#0B6B78] p-2 text-white transition-colors duration-150 ease-in hover:bg-[#08555f] disabled:opacity-60">
          {isSubmitting ? "Envoi…" : "Envoyer un lien"} <ArrowRight />
        </button>
      </form>
      <div className="flex items-center gap-2 rounded-2xl bg-[#E0F2F4] p-3 px-6">
        <Shield className="shrink-0 text-[#0B6B78]" size={15} />
        <p className="text-sm text-gray-500">Si un lien est envoyé, il sera valable pendant <span className="font-bold text-black">30 minutes</span>. Ignorez la demande si vous n’en êtes pas à l’origine.</p>
      </div>
      <div className="flex flex-col items-center justify-center gap-2 text-gray-500 md:flex-row">
        <p>Vous vous souvenez de votre mot de passe ?</p>
        <Link to="/auth/login" className="font-bold text-[#0B6B78]">Se connecter</Link>
      </div>
    </div>
  );
};

export default ResetPasswordRequest;
