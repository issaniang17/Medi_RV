import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import InfoCadre from "./info_cadre";
import { ArrowRight } from "lucide-react";
import DoctorCard from "./doctorCard";
import { toApiError } from "../services/api";
import { doctorService } from "../services/doctor.service";
import type { PublicDoctor } from "../types/doctor";

const MedecinPreview = () => {
  const [doctors, setDoctors] = useState<PublicDoctor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    void doctorService.getPublicDoctors({ page: 1, limit: 3 })
      .then((response) => {
        if (isCurrent) setDoctors(response.data);
      })
      .catch((error: unknown) => {
        toApiError(error);
        if (isCurrent) setHasError(true);
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });
    return () => { isCurrent = false; };
  }, []);

  return (
    <div className="flex flex-col gap-5 bg-[#F4F7F9] px-8 py-10 text-black" id="medecins">
      <InfoCadre width="w-40" style="text-sm font-semibold" info="Médecins vérifiés" key="medecins" />
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <h2 className="text-2xl font-bold md:text-3xl">Nos médecins disponibles</h2>
        <div className="flex items-center gap-2 text-lg text-[#0B6B78]">
          <Link to="/doctors" className="duration-150 hover:-translate-x-0.5">Voir tous les médecins</Link>
          <ArrowRight size={16} />
        </div>
      </div>
      {isLoading && <p role="status" className="py-6 text-center text-gray-600">Chargement des médecins…</p>}
      {!isLoading && hasError && <p role="status" className="py-6 text-center text-gray-600">Les médecins ne peuvent pas être chargés pour le moment. <Link className="text-[#0B6B78] underline" to="/doctors">Consulter le répertoire</Link>.</p>}
      {!isLoading && !hasError && doctors.length === 0 && <p role="status" className="py-6 text-center text-gray-600">Aucun médecin disponible pour le moment.</p>}
      {!hasError && doctors.length > 0 && (
        <div className="grid gap-5 md:grid-cols-3">
          {doctors.map((doctor) => <DoctorCard key={doctor.id} doctor={doctor} />)}
        </div>
      )}
    </div>
  );
};

export default MedecinPreview;
