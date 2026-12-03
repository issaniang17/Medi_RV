import { CalendarCheck, CalendarClock, CalendarX, CircleCheckBig, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import CardRv from "../../components/patients/cardRvStats";
import RvCard from "../../components/patients/rvCard";
import { useAuth } from "../../context/useAuth";
import { appointmentService } from "../../services/appointment.service";
import { ApiError, toApiError } from "../../services/api";
import { doctorService } from "../../services/doctor.service";
import { serviceService } from "../../services/service.service";
import type { Appointment, PatientAppointment } from "../../types/appointment";
import type { DoctorService, PublicDoctor } from "../../types/doctor";

async function loadAppointmentsWithDetails(): Promise<PatientAppointment[]> {
  const appointments = await appointmentService.getMine();
  const doctorIds = [...new Set(appointments.map((appointment) => appointment.doctorId))];
  const serviceIds = [...new Set(appointments.map((appointment) => appointment.serviceId))];
  const [doctorEntries, serviceEntries] = await Promise.all([
    Promise.all(doctorIds.map(async (id): Promise<[string, PublicDoctor | null]> => {
      try { return [id, await doctorService.getPublicDoctor(id)]; }
      catch { return [id, null]; }
    })),
    Promise.all(serviceIds.map(async (id): Promise<[string, DoctorService | null]> => {
      try { return [id, await serviceService.getPublicService(id)]; }
      catch { return [id, null]; }
    })),
  ]);
  const doctors = new Map(doctorEntries);
  const services = new Map(serviceEntries);
  return appointments.map((appointment) => ({
    ...appointment,
    doctor: doctors.get(appointment.doctorId) ?? null,
    service: services.get(appointment.serviceId) ?? null,
  }));
}

const RendezVous = () => {
  const { user } = useAuth();
  const [loadState, setLoadState] = useState<
    | { key: string; status: "loaded"; appointments: PatientAppointment[] }
    | { key: string; status: "error"; error: ApiError }
    | null
  >(null);
  const [refreshCount, setRefreshCount] = useState(0);
  const [retryCount, setRetryCount] = useState(0);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [cancelErrors, setCancelErrors] = useState<Record<string, string>>({});
  const requestKey = `${refreshCount}:${retryCount}`;

  useEffect(() => {
    let isCurrent = true;
    void loadAppointmentsWithDetails()
      .then((appointments) => {
        if (isCurrent) setLoadState({ key: requestKey, status: "loaded", appointments });
      })
      .catch((error: unknown) => {
        if (isCurrent) setLoadState({ key: requestKey, status: "error", error: toApiError(error) });
      });
    return () => { isCurrent = false; };
  }, [requestKey]);

  const appointments = loadState?.key === requestKey && loadState.status === "loaded"
    ? loadState.appointments
    : null;
  const listError = loadState?.key === requestKey && loadState.status === "error"
    ? loadState.error
    : null;

  const handleCancel = async (id: string) => {
    const appointment = appointments?.find((item) => item.id === id);
    if (!appointment || cancellingId) return;
    const confirmed = window.confirm(
      `Voulez-vous vraiment annuler ce rendez-vous du ${appointment.date} à ${appointment.startTime} ?`,
    );
    if (!confirmed) return;

    setCancellingId(id);
    setCancelErrors((current) => ({ ...current, [id]: "" }));
    try {
      await appointmentService.cancel(id);
      toast.success("Le rendez-vous a été annulé.");
      setRefreshCount((count) => count + 1);
    } catch (error) {
      const apiError = toApiError(error);
      setCancelErrors((current) => ({
        ...current,
        [id]: apiError.status === 409
          ? apiError.message
          : "L’annulation a échoué. Réessayez ou actualisez la liste.",
      }));
    } finally {
      setCancellingId(null);
    }
  };

  if (user?.role !== "patient") {
    return <div className="p-8 text-center">Cette page est réservée aux patients.</div>;
  }

  const count = (status: Appointment["status"]) => appointments?.filter((item) => item.status === status).length ?? 0;
  const cancellationCount = count("cancelled") + count("rejected");

  return (
    <main className="grid gap-5 py-10">
      <header className="flex flex-col gap-3 px-6 py-3 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-3">
          <h1 className="text-3xl font-black">Mes rendez-vous</h1>
          <p className="text-gray-500">Retrouvez et gérez l’ensemble de vos consultations médicales.</p>
        </div>
        <Link to="/doctors" className="inline-flex items-center gap-2 rounded-lg bg-[#0B6B78] px-4 py-3 font-semibold text-white">
          <Search size={18} /> Trouver un médecin
        </Link>
      </header>

      {appointments && (
        <div className="grid grid-cols-2 gap-4 px-6 py-4 lg:grid-cols-4">
          <CardRv cardStyle="bg-white" icon={CalendarCheck} stats={count("accepted")} styleIcon="bg-[#E0F2F4] text-[#0B6B78]" title="Acceptés" positionParagraphe="flex-col-reverse flex" />
          <CardRv cardStyle="bg-white" icon={CalendarClock} stats={count("pending")} styleIcon="bg-[#FFFBEB] text-[#BB4D00]" title="En attente" positionParagraphe="flex-col-reverse flex" />
          <CardRv cardStyle="bg-white" icon={CircleCheckBig} stats={count("completed")} styleIcon="bg-[#ECFDF5] text-[#007A55]" title="Terminés" positionParagraphe="flex-col-reverse flex" />
          <CardRv cardStyle="bg-white" icon={CalendarX} stats={cancellationCount} styleIcon="bg-[#FCF4F4] text-[#C8332B]" title="Annulés / refusés" positionParagraphe="flex-col-reverse flex" />
        </div>
      )}

      {!appointments && !listError && <p className="px-6 py-10 text-center text-gray-600" role="status" aria-live="polite">Chargement de vos rendez-vous…</p>}
      {listError && (
        <div className="mx-6 rounded-xl border border-red-200 bg-red-50 p-5 text-red-800" role="alert">
          <p>Impossible de charger vos rendez-vous.</p>
          <button className="mt-2 underline" type="button" onClick={() => setRetryCount((count) => count + 1)}>Réessayer</button>
        </div>
      )}
      {appointments?.length === 0 && <p className="mx-6 rounded-xl bg-white p-8 text-center text-gray-600" role="status">Vous n’avez pas encore de rendez-vous. <Link className="text-[#0B6B78] underline" to="/doctors">Rechercher un médecin</Link>.</p>}
      {appointments && appointments.length > 0 && (
        <section className="flex flex-col gap-5 px-6 py-8 md:px-8 md:py-12" aria-label="Liste de mes rendez-vous">
          {appointments.map((appointment) => (
            <RvCard
              key={appointment.id}
              appointment={appointment}
              isCancelling={cancellingId === appointment.id}
              cancelError={cancelErrors[appointment.id]}
              onCancel={handleCancel}
            />
          ))}
        </section>
      )}
    </main>
  );
};

export default RendezVous;
