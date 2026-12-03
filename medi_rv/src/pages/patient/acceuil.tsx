import { Calendar, CalendarDays, CircleCheckBig, Stethoscope } from "lucide-react";
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import CardRv from "../../components/patients/cardRvStats";
import WelcomeCard from "../../components/patients/welcomeCard";
import { useAuth } from "../../context/useAuth";
import { ApiError, toApiError } from "../../services/api";
import { appointmentService } from "../../services/appointment.service";
import type { Appointment } from "../../types/appointment";

type AppointmentStats = {
  upcoming: number;
  completed: number;
  doctorsConsulted: number;
  cancelled: number;
};

function dakarDateTime(): { date: string; time: string } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Dakar",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? "";
  return {
    date: `${part("year")}-${part("month")}-${part("day")}`,
    time: `${part("hour")}:${part("minute")}`,
  };
}

function calculateStats(appointments: Appointment[]): AppointmentStats {
  const now = dakarDateTime();
  const completedAppointments = appointments.filter(
    (appointment) => appointment.status === "completed",
  );
  return {
    upcoming: appointments.filter((appointment) => {
      const blocksFuture = appointment.status === "pending" || appointment.status === "accepted";
      return blocksFuture && (
        appointment.date > now.date ||
        (appointment.date === now.date && appointment.startTime > now.time)
      );
    }).length,
    completed: completedAppointments.length,
    doctorsConsulted: new Set(completedAppointments.map((appointment) => appointment.doctorId)).size,
    cancelled: appointments.filter((appointment) => appointment.status === "cancelled").length,
  };
}

const Acceuil = () => {
  const { user, isLoading } = useAuth();
  const [loadState, setLoadState] = useState<
    | { key: string; status: "loaded"; appointments: Appointment[] }
    | { key: string; status: "error"; error: ApiError }
    | null
  >(null);
  const [retryCount, setRetryCount] = useState(0);
  const userId = user?.id;
  const requestKey = `${userId ?? ""}:${retryCount}`;

  useEffect(() => {
    if (!userId) return;
    let isCurrent = true;
    void appointmentService
      .getMine()
      .then((appointments) => {
        if (isCurrent) setLoadState({ key: requestKey, status: "loaded", appointments });
      })
      .catch((error: unknown) => {
        if (isCurrent) setLoadState({ key: requestKey, status: "error", error: toApiError(error) });
      });
    return () => { isCurrent = false; };
  }, [requestKey, userId]);

  if (isLoading) {
    return <div className="p-6 text-center" role="status" aria-live="polite">Chargement du profil…</div>;
  }
  if (!user) return <Navigate to="/auth/login" replace />;
  if (user.role !== "patient") return <Navigate to="/" replace />;

  const currentState = loadState?.key === requestKey ? loadState : null;
  const appointments = currentState?.status === "loaded" ? currentState.appointments : null;
  const error = currentState?.status === "error" ? currentState.error : null;
  const stats = appointments ? calculateStats(appointments) : null;

  return (
    <div className="py-10">
      <div className="mx-auto w-[95%] py-5 text-xl font-bold text-white">
        <WelcomeCard
          name={user.firstName}
          bgColor="bg-linear-to-r from-[#0B6370] to-[#0D343C]"
          urlIcon={CalendarDays}
          url="/auth/me/appointments"
          urlName="Voir mes rendez-vous"
          statAccepted={stats && stats.upcoming > 0 ? stats.upcoming : undefined}
          acceptedgWord="rendez-vous"
        />
      </div>

      {!appointments && !error && (
        <p className="p-6 text-center text-gray-600" role="status" aria-live="polite">
          Chargement de vos statistiques…
        </p>
      )}
      {error && (
        <div className="mx-auto my-4 flex w-[95%] flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-5 text-red-800" role="alert">
          <p>Impossible de charger vos statistiques de rendez-vous. Aucune valeur n’a été affichée.</p>
          <button className="w-fit underline" type="button" onClick={() => setRetryCount((count) => count + 1)}>
            Réessayer
          </button>
        </div>
      )}
      {appointments && stats && (
        <>
          {appointments.length === 0 && (
            <p className="mx-auto my-3 w-[95%] rounded-xl bg-white p-4 text-center text-gray-600" role="status">
              Vous n’avez pas encore de rendez-vous.
            </p>
          )}
          <div className="grid grid-cols-2 gap-4 bg-white px-6 py-8">
            <CardRv
              title="RDV à venir"
              stats={stats.upcoming}
              styleIcon="bg-[#E0F2F4] text-[#15717D]"
              icon={Calendar}
            />
            <CardRv
              title="RDV réalisés"
              stats={stats.completed}
              styleIcon="bg-[#ECFDF5] text-[#22A77B]"
              icon={CircleCheckBig}
            />
            <CardRv
              title="Médecins consultés"
              stats={stats.doctorsConsulted}
              styleIcon="bg-[#FFFBEB] text-[#E17201]"
              icon={Stethoscope}
            />
            <CardRv
              title="RDV annulés"
              stats={stats.cancelled}
              styleIcon="bg-[#F5F3FF] text-[#7F22FE]"
              icon={Calendar}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default Acceuil;
