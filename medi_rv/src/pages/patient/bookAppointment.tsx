import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../../context/useAuth";
import { appointmentService } from "../../services/appointment.service";
import { ApiError, toApiError } from "../../services/api";
import { doctorService } from "../../services/doctor.service";
import { serviceService } from "../../services/service.service";
import type { AppointmentSlots } from "../../types/appointment";
import type { DoctorService, PublicDoctor } from "../../types/doctor";

function addDays(date: string, days: number): string {
  const value = new Date(`${date}T00:00:00.000Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

function isValidPeriod(from: string, to: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to)) return false;
  const fromTime = Date.parse(`${from}T00:00:00.000Z`);
  const toTime = Date.parse(`${to}T00:00:00.000Z`);
  const days = (toTime - fromTime) / 86_400_000 + 1;
  return Number.isFinite(fromTime) && Number.isFinite(toTime) && days >= 1 && days <= 31;
}

function formatDate(date: string): string {
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "full" }).format(
    new Date(`${date}T00:00:00`),
  );
}

const today = new Date().toISOString().slice(0, 10);

const BookAppointment = () => {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [doctorState, setDoctorState] = useState<
    | { id: string; status: "loaded"; doctor: PublicDoctor; services: DoctorService[] }
    | { id: string; status: "error"; error: ApiError }
    | null
  >(null);
  const [retryDoctor, setRetryDoctor] = useState(0);
  const [selection, setSelection] = useState<{ doctorId: string; serviceId: string } | null>(null);
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(addDays(today, 13));
  const [slotsState, setSlotsState] = useState<
    | { key: string; status: "loaded"; result: AppointmentSlots }
    | { key: string; status: "error"; error: ApiError }
    | null
  >(null);
  const [retrySlots, setRetrySlots] = useState(0);
  const [selectedSlot, setSelectedSlot] = useState<{ key: string; date: string; startTime: string } | null>(null);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const [submitError, setSubmitError] = useState<ApiError | null>(null);

  useEffect(() => {
    if (!doctorId) return;
    let isCurrent = true;
    void Promise.all([
      doctorService.getPublicDoctor(doctorId),
      serviceService.getPublicForDoctor(doctorId),
    ])
      .then(([doctor, services]) => {
        if (isCurrent) setDoctorState({ id: doctorId, status: "loaded", doctor, services });
      })
      .catch((error: unknown) => {
        if (isCurrent) setDoctorState({ id: doctorId, status: "error", error: toApiError(error) });
      });
    return () => { isCurrent = false; };
  }, [doctorId, retryDoctor]);

  const currentDoctorState = doctorId && doctorState?.id === doctorId ? doctorState : null;
  const doctor = currentDoctorState?.status === "loaded" ? currentDoctorState.doctor : null;
  const services = currentDoctorState?.status === "loaded" ? currentDoctorState.services : [];
  const selectedServiceId = doctorId && selection?.doctorId === doctorId ? selection.serviceId : "";
  const periodValid = isValidPeriod(from, to);
  const slotsKey = `${doctorId ?? ""}|${selectedServiceId}|${from}|${to}|${retrySlots}`;
  const currentSlotsState = slotsState?.key === slotsKey ? slotsState : null;
  const availableSlots = currentSlotsState?.status === "loaded" ? currentSlotsState.result : null;
  const currentSlot = selectedSlot?.key === slotsKey ? selectedSlot : null;

  useEffect(() => {
    if (!doctorId || !selectedServiceId || !periodValid) return;
    let isCurrent = true;
    void appointmentService
      .getAvailableSlots(doctorId, { serviceId: selectedServiceId, from, to })
      .then((result) => {
        if (isCurrent) setSlotsState({ key: slotsKey, status: "loaded", result });
      })
      .catch((error: unknown) => {
        if (isCurrent) setSlotsState({ key: slotsKey, status: "error", error: toApiError(error) });
      });
    return () => { isCurrent = false; };
  }, [doctorId, selectedServiceId, from, to, periodValid, slotsKey]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current || !selectedServiceId || !currentSlot || !availableSlots) return;
    if (!reason.trim()) {
      setSubmitError(new ApiError("Le motif du rendez-vous est obligatoire.", 400));
      return;
    }
    const slotStillAvailable = availableSlots.slots.some(
      (slot) => slot.date === currentSlot.date && slot.startTime === currentSlot.startTime,
    );
    if (!slotStillAvailable) {
      setSubmitError(new ApiError("Ce créneau n’est plus disponible. Actualisez la liste et choisissez-en un autre.", 409));
      setRetrySlots((count) => count + 1);
      return;
    }
    submittingRef.current = true;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const appointment = await appointmentService.create({
        serviceId: selectedServiceId,
        date: currentSlot.date,
        startTime: currentSlot.startTime,
        reason: reason.trim(),
      });
      toast.success(`Votre demande pour le ${appointment.date} à ${appointment.startTime} a été envoyée.`);
      navigate("/auth/me/appointments");
    } catch (error) {
      const apiError = toApiError(error);
      setSubmitError(apiError);
      if (apiError.status === 409) setRetrySlots((count) => count + 1);
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  if (user?.role !== "patient") {
    return <div className="mx-auto mt-24 max-w-2xl p-8 text-center">Cette page est réservée aux patients.</div>;
  }

  return (
    <main className="mx-auto mt-24 max-w-4xl px-5 py-8 text-gray-900">
      <Link to={doctorId ? `/doctors/${doctorId}` : "/doctors"} className="text-[#0B6B78] underline">Retour à la fiche médecin</Link>
      <h1 className="mt-5 text-3xl font-bold">Prendre rendez-vous</h1>
      {!doctorId && <p className="mt-6" role="alert">Identifiant médecin manquant.</p>}
      {doctorId && !currentDoctorState && <p className="mt-6" role="status" aria-live="polite">Chargement du profil et des services…</p>}
      {currentDoctorState?.status === "error" && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-5 text-red-800" role="alert">
          <p>Impossible de charger le médecin et ses services.</p>
          <button className="mt-2 underline" type="button" onClick={() => setRetryDoctor((count) => count + 1)}>Réessayer</button>
        </div>
      )}
      {doctor && (
        <section className="mt-6 rounded-2xl bg-white p-5 shadow-sm md:p-8">
          <h2 className="text-xl font-semibold">Dr. {doctor.firstName} {doctor.lastName}</h2>
          <p className="text-[#29997B]">{doctor.specialty} · {doctor.establishmentName}, {doctor.city}</p>
          {services.length === 0 ? (
            <p className="mt-6 rounded-lg bg-amber-50 p-4 text-amber-900" role="status">Ce médecin n’a pas encore de service réservable.</p>
          ) : (
            <>
              <label className="mt-6 flex flex-col gap-2 font-medium">
                Service
                <select className="rounded-lg border border-gray-300 p-3" value={selectedServiceId} onChange={(event) => {
                  setSelection({ doctorId: doctor.id, serviceId: event.target.value });
                  setSelectedSlot(null);
                  setSubmitError(null);
                }}>
                  <option value="">Choisir un service</option>
                  {services.map((service) => <option key={service.id} value={service.id}>{service.name} · {service.duration} min · {new Intl.NumberFormat("fr-FR").format(service.price)} FCFA</option>)}
                </select>
              </label>

              {selectedServiceId && (
                <>
                    <fieldset className="mt-6 grid gap-4 sm:grid-cols-2">
                    <legend className="sr-only">Période de recherche des créneaux</legend>
                    <label className="flex flex-col gap-2 font-medium">À partir du<input className="rounded-lg border border-gray-300 p-3" type="date" min={today} value={from} onChange={(event) => { setFrom(event.target.value); setSelectedSlot(null); }} /></label>
                    <label className="flex flex-col gap-2 font-medium">Jusqu’au<input className="rounded-lg border border-gray-300 p-3" type="date" min={from} max={from ? addDays(from, 30) : undefined} value={to} onChange={(event) => { setTo(event.target.value); setSelectedSlot(null); }} /></label>
                  </fieldset>
                  {!periodValid && <p className="mt-3 text-sm text-red-700" role="alert">Choisissez une période valide de 31 jours maximum.</p>}
                  {periodValid && !currentSlotsState && <p className="mt-5" role="status" aria-live="polite">Recherche des créneaux disponibles…</p>}
                  {currentSlotsState?.status === "error" && (
                    <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800" role="alert">
                      <p>Impossible de charger les créneaux. {currentSlotsState.error.message}</p>
                      <button className="mt-2 underline" type="button" onClick={() => setRetrySlots((count) => count + 1)}>Réessayer</button>
                    </div>
                  )}
                  {availableSlots && availableSlots.slots.length === 0 && <p className="mt-5 rounded-lg bg-gray-50 p-4 text-gray-700" role="status">Aucun créneau disponible sur cette période. Essayez d’autres dates.</p>}
                  {availableSlots && availableSlots.slots.length > 0 && (
                    <label className="mt-5 flex flex-col gap-2 font-medium">
                      Créneau disponible
                      <select className="rounded-lg border border-gray-300 p-3" value={currentSlot ? `${currentSlot.date}|${currentSlot.startTime}` : ""} onChange={(event) => {
                        const [date, startTime] = event.target.value.split("|");
                        if (date && startTime) setSelectedSlot({ key: slotsKey, date, startTime });
                        else setSelectedSlot(null);
                        setSubmitError(null);
                      }}>
                        <option value="">Choisir un créneau</option>
                        {availableSlots.slots.map((slot) => <option key={`${slot.date}-${slot.startTime}`} value={`${slot.date}|${slot.startTime}`}>{formatDate(slot.date)} · {slot.startTime}–{slot.endTime}</option>)}
                      </select>
                      <span className="text-sm font-normal text-gray-600">Durée : {availableSlots.duration} min · Tarif : {new Intl.NumberFormat("fr-FR").format(availableSlots.price)} FCFA</span>
                    </label>
                  )}
                  <form className="mt-6" onSubmit={handleSubmit}>
                    <label className="flex flex-col gap-2 font-medium">Motif du rendez-vous
                      <textarea className="min-h-24 rounded-lg border border-gray-300 p-3 font-normal" required value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Décrivez brièvement le motif de votre consultation" />
                    </label>
                    {submitError && <p className="mt-3 rounded-lg bg-red-50 p-3 text-red-800" role="alert">{submitError.status === 409 ? "Ce créneau vient d’être réservé ou n’est plus disponible. Les disponibilités ont été actualisées; choisissez-en un autre." : submitError.message || "La réservation a échoué. Vérifiez les informations puis réessayez."}</p>}
                    <button className="mt-5 w-full rounded-lg bg-[#0B6B78] px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50" type="submit" disabled={submitting || !currentSlot || !availableSlots}>
                      {submitting ? "Envoi de la demande…" : "Confirmer la demande"}
                    </button>
                  </form>
                </>
              )}
            </>
          )}
        </section>
      )}
    </main>
  );
};

export default BookAppointment;
