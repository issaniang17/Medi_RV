import { Calendar, CircleX, Clock, MapPin } from "lucide-react";
import type { PatientAppointment } from "../../types/appointment";

type RvCardProps = {
  appointment: PatientAppointment;
  isCancelling: boolean;
  cancelError?: string;
  onCancel: (id: string) => void;
};

const statusLabels: Record<PatientAppointment["status"], string> = {
  pending: "En attente",
  accepted: "Accepté",
  rejected: "Refusé",
  cancelled: "Annulé",
  completed: "Terminé",
};

const statusStyles: Record<PatientAppointment["status"], string> = {
  pending: "bg-amber-50 text-amber-800 border-amber-300",
  accepted: "bg-cyan-50 text-cyan-800 border-cyan-300",
  rejected: "bg-red-50 text-red-800 border-red-300",
  cancelled: "bg-gray-100 text-gray-700 border-gray-300",
  completed: "bg-green-50 text-green-800 border-green-300",
};

function formatDate(date: string): string {
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(
    new Date(`${date}T00:00:00`),
  );
}

const RvCard = ({ appointment, isCancelling, cancelError, onCancel }: RvCardProps) => {
  const doctorName = appointment.doctor
    ? `Dr. ${appointment.doctor.firstName} ${appointment.doctor.lastName}`
    : `Médecin (${appointment.doctorId})`;
  const serviceName = appointment.service?.name ?? `Service (${appointment.serviceId})`;
  const address = appointment.doctor
    ? `${appointment.doctor.address}, ${appointment.doctor.city}`
    : "Adresse du médecin indisponible";

  return (
    <article className="flex flex-col justify-between gap-5 rounded-2xl bg-white px-4 py-6 shadow-sm">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h3 className="font-semibold">{doctorName}</h3>
            <p className="text-[#29997B]">{serviceName}</p>
            {appointment.doctor && <p className="text-sm text-gray-600">{appointment.doctor.specialty}</p>}
          </div>
          <span className={`w-fit rounded-full border px-3 py-1 text-sm ${statusStyles[appointment.status]}`}>
            {statusLabels[appointment.status]}
          </span>
        </div>
        <div className="flex flex-col gap-3 text-sm text-gray-700 md:flex-row md:flex-wrap md:gap-6">
          <span className="flex items-center gap-2"><Calendar className="text-[#0B6B78]" size={18} />{formatDate(appointment.date)}</span>
          <span className="flex items-center gap-2"><Clock className="text-[#0B6B78]" size={18} />{appointment.startTime}–{appointment.endTime}</span>
          <span className="flex items-center gap-2"><MapPin className="text-[#0B6B78]" size={18} />{address}</span>
          {appointment.service && <span>{appointment.service.duration} min</span>}
          <span>Tarif à la réservation : {new Intl.NumberFormat("fr-FR").format(appointment.priceAtBooking)} FCFA</span>
        </div>
        <p className="text-sm text-gray-600"><span className="font-medium">Motif :</span> {appointment.reason}</p>
      </div>
      {(cancelError || ["pending", "accepted"].includes(appointment.status)) && (
        <div className="flex flex-col items-start gap-3 border-t border-gray-200 pt-4">
          {cancelError && <p className="text-sm text-red-700" role="alert">{cancelError}</p>}
          {["pending", "accepted"].includes(appointment.status) && (
            <button
              className="inline-flex items-center gap-2 rounded-full border border-red-500 px-3 py-2 text-sm text-red-700 disabled:opacity-50"
              type="button"
              disabled={isCancelling}
              onClick={() => onCancel(appointment.id)}
            >
              <CircleX size={18} />{isCancelling ? "Annulation…" : "Annuler le rendez-vous"}
            </button>
          )}
        </div>
      )}
    </article>
  );
};

export default RvCard;
