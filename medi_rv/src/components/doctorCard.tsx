import { MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import type { PublicDoctor } from "../types/doctor";

export type PublicDoctorCardProps = {
  doctor: PublicDoctor;
  size?: string;
};

export type doctorProps = {
  id: number;
  nom: string;
  prenom: string;
  specialite: string;
  adresse: string;
  prix: string;
  disponibilite: string;
  link?: boolean;
  size?: string;
};

const DoctorCard = ({ doctor, size }: PublicDoctorCardProps) => {
  const fullName = `${doctor.firstName} ${doctor.lastName}`;

  return (
    <Link
      to={`/doctors/${doctor.id}`}
      aria-label={`Voir le profil du Dr ${fullName}`}
      className={`my-5 flex flex-col gap-5 rounded-2xl border border-transparent bg-white px-4 py-6 leading-loose shadow-sm transition-all duration-150 hover:border-[#0B6B78] focus-visible:outline-2 focus-visible:outline-[#0B6B78] ${size ?? ""}`}
    >
      <div className="flex flex-col gap-4">
        <div className="flex gap-3">
          <div className="flex size-15 items-center justify-center rounded-lg bg-[#E0F2F4] p-3 text-lg font-bold text-[#0B6B78]">
            {doctor.firstName.charAt(0).toUpperCase()} {doctor.lastName.charAt(0).toUpperCase()}
          </div>
          <div className="space-y-1">
            <h3>Dr. {fullName}</h3>
            <p className="text-[#29997B]">{doctor.specialty}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 font-light text-gray-500">
          <MapPin size={14} />
          <p>{doctor.establishmentName} · {doctor.city}</p>
        </div>
      </div>
      <div className="border-t border-gray-200 pt-3 text-sm text-gray-600">
        <p>{doctor.address}</p>
        <p className="mt-1">Tél. {doctor.phone}</p>
      </div>
    </Link>
  );
};

export default DoctorCard;
