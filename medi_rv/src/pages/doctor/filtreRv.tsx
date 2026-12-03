import { useParams } from "react-router-dom";
import { useDoctorAppointments } from "../../hooks/useDoctorAppointments";
import type { AppointmentStatus, DoctorAppointment } from "../../types/appointment";

const statusLabels: Record<AppointmentStatus, string> = {
  pending: "En attente",
  accepted: "Accepté",
  rejected: "Refusé",
  cancelled: "Annulé",
  completed: "Terminé",
};

const statusStyles: Record<AppointmentStatus, string> = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  accepted: "bg-emerald-50 text-emerald-800 border-emerald-200",
  rejected: "bg-red-50 text-red-800 border-red-200",
  cancelled: "bg-gray-100 text-gray-700 border-gray-200",
  completed: "bg-sky-50 text-sky-800 border-sky-200",
};

function dateLabel(date: string): string {
  const [year, month, day] = date.slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
}

const FiltreRv = () => {
  const { slug = "all" } = useParams();
  const { appointments, isLoading, error, reload, hasEnded, performAction, pendingAction } = useDoctorAppointments();
  const filtered = slug === "all"
    ? appointments
    : appointments.filter((appointment) => appointment.status === slug);

  if (isLoading) {
    return <p role="status" aria-live="polite" className="rounded-xl bg-white p-6 text-gray-600">Chargement des rendez-vous…</p>;
  }
  if (error) {
    return <div className="rounded-xl bg-white p-6"><p role="alert" className="text-red-700">{error || "Impossible de charger les rendez-vous."}</p><button type="button" onClick={reload} className="mt-3 text-[#0B6B78] underline">Réessayer</button></div>;
  }
  if (filtered.length === 0) {
    return <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center text-gray-600">Aucun rendez-vous dans cette catégorie.</div>;
  }

  return (
    <div className="flex flex-col gap-4">
      {filtered.map((appointment: DoctorAppointment) => (
        <article key={appointment.id} className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-semibold">{appointment.patient ? `${appointment.patient.firstName} ${appointment.patient.lastName}` : "Patient indisponible"}</h2>
              <p className="mt-1 text-sm text-gray-600">{dateLabel(appointment.date)} · {appointment.startTime} – {appointment.endTime}</p>
              <p className="mt-1 text-sm text-gray-600">{appointment.service?.name ?? "Service indisponible"}</p>
            </div>
            <span className={`rounded-full border px-3 py-1 text-sm ${statusStyles[appointment.status]}`}>{statusLabels[appointment.status]}</span>
          </div>
          <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
            <p><span className="font-medium">Motif :</span> {appointment.reason}</p>
            <p><span className="font-medium">Tarif réservé :</span> {new Intl.NumberFormat("fr-FR").format(appointment.priceAtBooking)} FCFA</p>
            {appointment.patient && <p><span className="font-medium">Téléphone :</span> {appointment.patient.phone || "Non renseigné"}</p>}
            {appointment.service && <p><span className="font-medium">Durée :</span> {appointment.service.duration} min · Tarif actuel : {new Intl.NumberFormat("fr-FR").format(appointment.service.price)} FCFA</p>}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {appointment.status === "pending" && <>
              <button type="button" disabled={Boolean(pendingAction)} onClick={() => void performAction(appointment, "accept")} className="rounded-lg bg-[#0B6B78] px-3 py-2 text-sm text-white disabled:opacity-50">{pendingAction === appointment.id ? "Traitement…" : "Accepter"}</button>
              <button type="button" disabled={Boolean(pendingAction)} onClick={() => void performAction(appointment, "reject")} className="rounded-lg border border-red-300 px-3 py-2 text-sm text-red-700 disabled:opacity-50">Refuser</button>
            </>}
            {appointment.status === "accepted" && (hasEnded(appointment) ? (
              <button type="button" disabled={Boolean(pendingAction)} onClick={() => void performAction(appointment, "complete")} className="rounded-lg bg-[#0B6B78] px-3 py-2 text-sm text-white disabled:opacity-50">{pendingAction === appointment.id ? "Traitement…" : "Marquer comme terminé"}</button>
            ) : <p className="text-sm text-gray-500">La clôture sera disponible après l’heure de fin.</p>)}
          </div>
        </article>
      ))}
    </div>
  );
};

export default FiltreRv;
