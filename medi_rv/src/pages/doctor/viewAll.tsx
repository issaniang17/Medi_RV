import { Activity, ArrowRight, Calendar, Clock, Info, UsersRound } from "lucide-react";
import { Link } from "react-router-dom";
import WelcomeCard from "../../components/patients/welcomeCard";
import CardRv from "../../components/patients/cardRvStats";
import { useAuth } from "../../context/useAuth";
import { useDoctorAppointments } from "../../hooks/useDoctorAppointments";
import type { DoctorAppointment } from "../../types/appointment";

function dateLabel(date: string): string {
  const [year, month, day] = date.slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
}

const appointmentStatusLabels: Record<DoctorAppointment["status"], string> = {
  pending: "En attente",
  accepted: "Accepté",
  rejected: "Refusé",
  cancelled: "Annulé",
  completed: "Terminé",
};

function AppointmentCard({ appointment, busy, onAction, canComplete }: {
  appointment: DoctorAppointment;
  busy: boolean;
  onAction: (appointment: DoctorAppointment, action: "accept" | "reject" | "complete") => void;
  canComplete: boolean;
}) {
  return (
    <article className="rounded-xl bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-semibold">{appointment.patient ? `${appointment.patient.firstName} ${appointment.patient.lastName}` : "Patient indisponible"}</p>
          <p className="text-sm text-gray-600">{dateLabel(appointment.date)} · {appointment.startTime} – {appointment.endTime}</p>
          <p className="mt-1 text-sm text-gray-600">{appointment.service?.name ?? "Service indisponible"}</p>
          {appointment.service && <p className="text-sm text-gray-600">{appointment.service.duration} min · {new Intl.NumberFormat("fr-FR").format(appointment.service.price)} FCFA</p>}
          {appointment.patient && <p className="mt-1 text-sm text-gray-600">Tél. : {appointment.patient.phone || "Non renseigné"}</p>}
          <p className="mt-1 text-sm"><span className="font-medium">Motif :</span> {appointment.reason}</p>
        </div>
        <span className="rounded-full bg-gray-100 px-3 py-1 text-sm">{appointmentStatusLabels[appointment.status]}</span>
      </div>
      {appointment.status === "pending" && <div className="mt-3 flex gap-2">
        <button type="button" disabled={busy} onClick={() => onAction(appointment, "accept")} className="rounded-lg bg-[#0B6B78] px-3 py-2 text-sm text-white disabled:opacity-50">Accepter</button>
        <button type="button" disabled={busy} onClick={() => onAction(appointment, "reject")} className="rounded-lg border border-red-300 px-3 py-2 text-sm text-red-700 disabled:opacity-50">Refuser</button>
      </div>}
      {appointment.status === "accepted" && (canComplete
        ? <button type="button" disabled={busy} onClick={() => onAction(appointment, "complete")} className="mt-3 rounded-lg bg-[#0B6B78] px-3 py-2 text-sm text-white disabled:opacity-50">Marquer comme terminé</button>
        : <p className="mt-3 text-sm text-gray-500">La clôture sera disponible après l’heure de fin.</p>)}
    </article>
  );
}

const ViewAll = () => {
  const { user } = useAuth();
  const { appointments, isLoading, error, reload, hasEnded, performAction, pendingAction } = useDoctorAppointments();
  const pending = appointments.filter((appointment) => appointment.status === "pending");
  const accepted = appointments.filter((appointment) => appointment.status === "accepted");
  const completed = appointments.filter((appointment) => appointment.status === "completed");

  if (!user || user.role !== "doctor" || user.doctorStatus !== "approved") return null;

  return (
    <div className="flex flex-col gap-7">
      <div className="w-[95%] mx-auto text-white">
        <WelcomeCard
          bgColor="bg-linear-to-br from-[#0D2E35] to-[#133D42] leading-relaxed"
          name={`Dr ${user.firstName} ${user.lastName}`}
          url="/doctor/dashboard/availabilities/"
          urlIcon={Clock}
          urlName="Gérer mes disponibilités"
        />
      </div>

      {isLoading ? <p role="status" aria-live="polite" className="rounded-xl bg-white p-6 text-gray-600">Chargement des rendez-vous…</p> : error ? (
        <div className="mx-4 rounded-xl bg-white p-5"><p role="alert" className="text-red-700">{error || "Impossible de charger les rendez-vous."}</p><button type="button" onClick={reload} className="mt-3 text-[#0B6B78] underline">Réessayer</button></div>
      ) : <>
        <div className="grid grid-cols-2 gap-4 px-4 md:grid-cols-4">
          <CardRv icon={Calendar} stats={appointments.length} styleIcon="bg-[#DAEEF0] text-[#0B6B78]" title="Rendez-vous" cardStyle="bg-white flex-col-reverse items-start gap-2" positionParagraphe="flex flex-col-reverse text-black" />
          <CardRv icon={Info} stats={pending.length} styleIcon="bg-[#FFFBEB] text-[#BB4D00]" title="En attente" cardStyle="bg-white flex-col-reverse items-start gap-2" positionParagraphe="flex flex-col-reverse text-black" />
          <CardRv icon={UsersRound} stats={accepted.length} styleIcon="bg-[#ECFDF5] text-[#037B57]" title="Acceptés" cardStyle="bg-white flex-col-reverse items-start gap-2" positionParagraphe="flex flex-col-reverse text-black" />
          <CardRv icon={Activity} stats={completed.length} styleIcon="bg-[#F5F3FF] text-[#7612E8]" title="Terminés" cardStyle="bg-white flex-col-reverse items-start gap-2" positionParagraphe="flex flex-col-reverse text-black" />
        </div>

        <section className="flex flex-col gap-4 px-4 text-black">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-2xl font-bold">Demandes en attente <span className="text-sm font-normal text-gray-500">({pending.length})</span></h2>
            <Link to="/doctor/dashboard/appointments/pending" className="flex items-center gap-1 text-[#0B6B78]">Voir tout <ArrowRight size={15} /></Link>
          </div>
          {pending.length === 0 ? <p className="rounded-xl bg-white p-5 text-gray-600">Aucune demande en attente.</p> : pending.slice(0, 5).map((appointment) => <AppointmentCard key={appointment.id} appointment={appointment} busy={Boolean(pendingAction)} onAction={(item, action) => void performAction(item, action)} canComplete={hasEnded(appointment)} />)}
        </section>

        <section className="flex flex-col gap-4 px-4 text-black">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-2xl font-bold">Rendez-vous acceptés <span className="text-sm font-normal text-gray-500">({accepted.length})</span></h2>
            <Link to="/doctor/dashboard/appointments/accepted" className="flex items-center gap-1 text-[#0B6B78]">Voir tout <ArrowRight size={15} /></Link>
          </div>
          {accepted.length === 0 ? <p className="rounded-xl bg-white p-5 text-gray-600">Aucun rendez-vous accepté.</p> : accepted.slice(0, 5).map((appointment) => <AppointmentCard key={appointment.id} appointment={appointment} busy={Boolean(pendingAction)} onAction={(item, action) => void performAction(item, action)} canComplete={hasEnded(appointment)} />)}
        </section>
      </>}
    </div>
  );
};

export default ViewAll;
