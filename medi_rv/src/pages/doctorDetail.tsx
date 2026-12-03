import { ArrowLeft, MapPin, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ApiError, toApiError } from "../services/api";
import { doctorService } from "../services/doctor.service";
import type { PublicDoctor } from "../types/doctor";

const DoctorDetail = () => {
  const { id } = useParams();
  const [loadState, setLoadState] = useState<
    | { id: string; status: "loaded"; doctor: PublicDoctor }
    | { id: string; status: "error"; error: ApiError }
    | null
  >(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    if (!id) return;

    void doctorService
      .getPublicDoctor(id)
      .then((response) => {
        if (isCurrent) setLoadState({ id, status: "loaded", doctor: response });
      })
      .catch((cause: unknown) => {
        if (isCurrent) setLoadState({ id, status: "error", error: toApiError(cause) });
      });

    return () => {
      isCurrent = false;
    };
  }, [id, retryCount]);

  const currentState = id && loadState?.id === id ? loadState : null;
  const doctor = currentState?.status === "loaded" ? currentState.doctor : null;
  const error = currentState?.status === "error" ? currentState.error : null;

  return (
    <main className="mt-20 flex min-h-[70vh] justify-center px-6 py-10 text-black">
      <div className="w-full max-w-3xl">
        <Link to="/doctors" className="mb-6 inline-flex items-center gap-2 text-[#0B6B78] hover:underline">
          <ArrowLeft size={18} /> Retour à la liste
        </Link>
        {!id && <p className="py-12 text-center text-gray-600" role="alert">Identifiant médecin manquant.</p>}
        {id && !currentState && <p className="py-12 text-center text-gray-600" role="status" aria-live="polite">Chargement du profil médecin…</p>}
        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-800" role="alert">
            <p>{error.status === 404 ? "Ce médecin est introuvable ou n’est plus disponible." : "Impossible de charger ce profil médecin."}</p>
            {error.status !== 404 && <button className="mt-3 underline" type="button" onClick={() => setRetryCount((count) => count + 1)}>Réessayer</button>}
          </div>
        )}
        {doctor && (
          <article className="rounded-2xl bg-white p-6 shadow-sm md:p-10">
            <div className="flex items-start gap-4">
              <div className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-[#E0F2F4] text-xl font-bold text-[#0B6B78]">
                {doctor.firstName.charAt(0).toUpperCase()} {doctor.lastName.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-sm text-gray-500">Profil professionnel</p>
                <h1 className="text-2xl font-bold">Dr. {doctor.firstName} {doctor.lastName}</h1>
                <p className="mt-1 text-[#29997B]">{doctor.specialty}</p>
              </div>
            </div>
            <dl className="mt-8 grid gap-5 border-t border-gray-200 pt-6 sm:grid-cols-2">
              <div><dt className="text-sm text-gray-500">Établissement</dt><dd className="font-medium">{doctor.establishmentName}</dd></div>
              <div><dt className="text-sm text-gray-500">Numéro professionnel</dt><dd className="font-medium">{doctor.professionalNumber}</dd></div>
              <div className="flex items-start gap-2"><MapPin size={18} className="mt-1 text-[#0B6B78]" /><div><dt className="text-sm text-gray-500">Adresse</dt><dd className="font-medium">{doctor.address}, {doctor.city}</dd></div></div>
              <div className="flex items-start gap-2"><Phone size={18} className="mt-1 text-[#0B6B78]" /><div><dt className="text-sm text-gray-500">Téléphone</dt><dd><a className="font-medium text-[#0B6B78] hover:underline" href={`tel:${doctor.phone}`}>{doctor.phone}</a></dd></div></div>
            </dl>
            <Link
              to={`/auth/me/book/${doctor.id}`}
              className="mt-8 inline-flex rounded-lg bg-[#0B6B78] px-5 py-3 font-semibold text-white hover:bg-[#07545e]"
            >
              Choisir un service et un créneau
            </Link>
          </article>
        )}
      </div>
    </main>
  );
};

export default DoctorDetail;
