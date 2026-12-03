import { useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../context/useAuth";
import { ApiError, toApiError } from "../../services/api";
import { availabilityService } from "../../services/availability.service";
import type {
  DayOfWeek,
  DoctorAvailability,
  DoctorAvailabilityPayload,
  DoctorUnavailability,
  DoctorUnavailabilityPayload,
} from "../../types/availability";

const days: { value: DayOfWeek; label: string }[] = [
  { value: "monday", label: "Lundi" },
  { value: "tuesday", label: "Mardi" },
  { value: "wednesday", label: "Mercredi" },
  { value: "thursday", label: "Jeudi" },
  { value: "friday", label: "Vendredi" },
  { value: "saturday", label: "Samedi" },
  { value: "sunday", label: "Dimanche" },
];

type ListResult<T> =
  | { status: "loaded"; items: T[] }
  | { status: "error"; error: ApiError };

interface AvailabilityData {
  key: string;
  availabilities: ListResult<DoctorAvailability>;
  unavailabilities: ListResult<DoctorUnavailability>;
}

function dateLabel(date: string): string {
  const [year, month, day] = date.split("-");
  return `${day}/${month}/${year}`;
}

function formatRange(start: string | null, end: string | null): string {
  return start && end ? `${start} – ${end}` : "Journée entière";
}

const emptyAvailabilityForm = {
  day: "monday" as DayOfWeek,
  startTime: "09:00",
  endTime: "17:00",
};

const emptyUnavailabilityForm = {
  date: "",
  isFullDay: true,
  startTime: "09:00",
  endTime: "17:00",
  reason: "",
};

export default function Disponibility() {
  const { user } = useAuth();
  const [data, setData] = useState<AvailabilityData | null>(null);
  const [refresh, setRefresh] = useState(0);
  const [availabilityForm, setAvailabilityForm] = useState<DoctorAvailabilityPayload>(emptyAvailabilityForm);
  const [editingAvailabilityId, setEditingAvailabilityId] = useState<string | null>(null);
  const [showAvailabilityForm, setShowAvailabilityForm] = useState(false);
  const [unavailabilityForm, setUnavailabilityForm] = useState(emptyUnavailabilityForm);
  const [editingUnavailabilityId, setEditingUnavailabilityId] = useState<string | null>(null);
  const [showUnavailabilityForm, setShowUnavailabilityForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const requestKey = `${user?.id ?? ""}:${refresh}`;

  useEffect(() => {
    if (!user?.id || user.role !== "doctor" || user.doctorStatus !== "approved") return;
    let current = true;
    void Promise.allSettled([
      availabilityService.listMine(),
      availabilityService.listMyUnavailabilities(),
    ]).then(([availabilityResult, unavailabilityResult]) => {
      if (!current) return;
      setData({
        key: requestKey,
        availabilities: availabilityResult.status === "fulfilled"
          ? { status: "loaded", items: availabilityResult.value }
          : { status: "error", error: toApiError(availabilityResult.reason) },
        unavailabilities: unavailabilityResult.status === "fulfilled"
          ? { status: "loaded", items: unavailabilityResult.value }
          : { status: "error", error: toApiError(unavailabilityResult.reason) },
      });
    });
    return () => { current = false; };
  }, [requestKey, user?.doctorStatus, user?.id, user?.role]);

  const resetAvailabilityForm = () => {
    setAvailabilityForm(emptyAvailabilityForm);
    setEditingAvailabilityId(null);
    setShowAvailabilityForm(false);
  };

  const resetUnavailabilityForm = () => {
    setUnavailabilityForm(emptyUnavailabilityForm);
    setEditingUnavailabilityId(null);
    setShowUnavailabilityForm(false);
  };

  const handleAvailabilitySubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;
    if (!availabilityForm.startTime || !availabilityForm.endTime || availabilityForm.startTime >= availabilityForm.endTime) {
      toast.error("L’heure de début doit précéder l’heure de fin.");
      return;
    }
    setSaving(true);
    try {
      if (editingAvailabilityId) {
        await availabilityService.update(editingAvailabilityId, availabilityForm);
        toast.success("La disponibilité a été modifiée.");
      } else {
        await availabilityService.create(availabilityForm);
        toast.success("La disponibilité a été ajoutée.");
      }
      resetAvailabilityForm();
      setRefresh((value) => value + 1);
    } catch (error) {
      const apiError = toApiError(error);
      toast.error(apiError.message || "Impossible d’enregistrer cette disponibilité.");
    } finally {
      setSaving(false);
    }
  };

  const handleAvailabilityDelete = async (availability: DoctorAvailability) => {
    if (deletingId) return;
    const dayLabel = days.find((day) => day.value === availability.day)?.label ?? availability.day;
    if (!window.confirm(`Supprimer la disponibilité du ${dayLabel}, ${availability.startTime} – ${availability.endTime} ? L'opération peut échouer si des rendez-vous futurs ne sont plus couverts.`)) return;
    setDeletingId(availability.id);
    try {
      await availabilityService.delete(availability.id);
      toast.success("La disponibilité a été supprimée.");
      if (editingAvailabilityId === availability.id) resetAvailabilityForm();
      setRefresh((value) => value + 1);
    } catch (error) {
      const apiError = toApiError(error);
      toast.error(apiError.message || "Impossible de supprimer cette disponibilité.");
    } finally {
      setDeletingId(null);
    }
  };

  const beginAvailabilityEdit = (availability: DoctorAvailability) => {
    setAvailabilityForm({ day: availability.day, startTime: availability.startTime, endTime: availability.endTime });
    setEditingAvailabilityId(availability.id);
    setShowAvailabilityForm(true);
  };

  const handleUnavailabilitySubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;
    if (!unavailabilityForm.date) {
      toast.error("Sélectionnez une date pour cette absence.");
      return;
    }
    if (!unavailabilityForm.isFullDay && (!unavailabilityForm.startTime || !unavailabilityForm.endTime || unavailabilityForm.startTime >= unavailabilityForm.endTime)) {
      toast.error("L’heure de début doit précéder l’heure de fin.");
      return;
    }
    const payload: DoctorUnavailabilityPayload = {
      date: unavailabilityForm.date,
      isFullDay: unavailabilityForm.isFullDay,
      startTime: unavailabilityForm.isFullDay ? null : unavailabilityForm.startTime,
      endTime: unavailabilityForm.isFullDay ? null : unavailabilityForm.endTime,
      reason: unavailabilityForm.reason.trim() || null,
    };
    setSaving(true);
    try {
      if (editingUnavailabilityId) {
        await availabilityService.updateUnavailability(editingUnavailabilityId, payload);
        toast.success("L’absence a été modifiée.");
      } else {
        await availabilityService.createUnavailability(payload);
        toast.success("L’absence a été déclarée.");
      }
      resetUnavailabilityForm();
      setRefresh((value) => value + 1);
    } catch (error) {
      const apiError = toApiError(error);
      toast.error(apiError.message || "Impossible d’enregistrer cette absence.");
    } finally {
      setSaving(false);
    }
  };

  const handleUnavailabilityDelete = async (absence: DoctorUnavailability) => {
    if (deletingId) return;
    if (!window.confirm(`Supprimer l’absence du ${dateLabel(absence.date)} ?`)) return;
    setDeletingId(absence.id);
    try {
      await availabilityService.deleteUnavailability(absence.id);
      toast.success("L’absence a été supprimée.");
      if (editingUnavailabilityId === absence.id) resetUnavailabilityForm();
      setRefresh((value) => value + 1);
    } catch (error) {
      const apiError = toApiError(error);
      toast.error(apiError.message || "Impossible de supprimer cette absence.");
    } finally {
      setDeletingId(null);
    }
  };

  const beginUnavailabilityEdit = (absence: DoctorUnavailability) => {
    setUnavailabilityForm({
      date: absence.date.slice(0, 10),
      isFullDay: absence.isFullDay,
      startTime: absence.startTime ?? "09:00",
      endTime: absence.endTime ?? "17:00",
      reason: absence.reason ?? "",
    });
    setEditingUnavailabilityId(absence.id);
    setShowUnavailabilityForm(true);
  };

  if (!user || user.role !== "doctor" || user.doctorStatus !== "approved") {
    return <p role="alert" className="text-[#C8322A]">Votre compte ne permet pas l’accès à la gestion des disponibilités.</p>;
  }

  const currentData = data?.key === requestKey ? data : null;
  const loading = <p role="status" aria-live="polite" className="rounded-xl bg-white p-5 text-gray-600">Chargement…</p>;

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 text-[#0D2E35]">
      <header>
        <h1 className="text-2xl font-bold md:text-3xl">Disponibilités et absences</h1>
        <p className="mt-2 text-sm text-gray-600">Les horaires définissent vos plages habituelles. Les absences bloquent les périodes indiquées; les créneaux réservables sont recalculés par le serveur.</p>
      </header>

      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Horaires habituels</h2>
            <p className="text-sm text-gray-500">Une même journée peut comporter plusieurs plages.</p>
          </div>
          {!showAvailabilityForm && <button type="button" onClick={() => { setAvailabilityForm(emptyAvailabilityForm); setEditingAvailabilityId(null); setShowAvailabilityForm(true); }} className="inline-flex items-center gap-2 rounded-lg bg-[#0B6B78] px-4 py-2 text-white"><Plus size={18} /> Ajouter un horaire</button>}
        </div>

        {showAvailabilityForm && (
          <form onSubmit={handleAvailabilitySubmit} className="grid gap-4 rounded-xl border border-gray-200 bg-white p-5 md:grid-cols-4">
            <h3 className="font-semibold md:col-span-4">{editingAvailabilityId ? "Modifier l’horaire" : "Nouvel horaire"}</h3>
            <label className="flex flex-col gap-1 text-sm">Jour
              <select required value={availabilityForm.day} onChange={(event) => setAvailabilityForm((form) => ({ ...form, day: event.target.value as DayOfWeek }))} className="rounded-lg border border-gray-300 px-3 py-2">
                {days.map((day) => <option key={day.value} value={day.value}>{day.label}</option>)}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm">Début
              <input required type="time" value={availabilityForm.startTime} onChange={(event) => setAvailabilityForm((form) => ({ ...form, startTime: event.target.value }))} className="rounded-lg border border-gray-300 px-3 py-2" />
            </label>
            <label className="flex flex-col gap-1 text-sm">Fin
              <input required type="time" value={availabilityForm.endTime} onChange={(event) => setAvailabilityForm((form) => ({ ...form, endTime: event.target.value }))} className="rounded-lg border border-gray-300 px-3 py-2" />
            </label>
            <div className="flex items-end gap-2">
              <button disabled={saving} type="submit" className="rounded-lg bg-[#0B6B78] px-4 py-2 text-white disabled:opacity-60">{saving ? "Enregistrement…" : "Enregistrer"}</button>
              <button disabled={saving} type="button" onClick={resetAvailabilityForm} aria-label="Annuler" className="rounded-lg border border-gray-300 p-2"><X size={18} /></button>
            </div>
          </form>
        )}

        {!currentData ? loading : currentData.availabilities.status === "error" ? (
          <div className="rounded-xl bg-white p-5"><p role="alert" className="text-red-700">{currentData.availabilities.error.message || "Impossible de charger les horaires."}</p><button type="button" onClick={() => setRefresh((value) => value + 1)} className="mt-3 text-[#0B6B78] underline">Réessayer</button></div>
        ) : currentData.availabilities.items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white p-6 text-center text-gray-600">Aucun horaire habituel configuré.</div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {currentData.availabilities.items.map((availability) => (
              <article key={availability.id} className="flex items-center justify-between gap-3 rounded-xl bg-white p-4 shadow-sm">
                <div><h3 className="font-semibold">{days.find((day) => day.value === availability.day)?.label ?? availability.day}</h3><p className="text-[#0B6B78]">{availability.startTime} – {availability.endTime}</p></div>
                <div className="flex gap-1">
                  <button type="button" disabled={Boolean(deletingId) || saving} onClick={() => beginAvailabilityEdit(availability)} aria-label="Modifier l’horaire" className="rounded-lg p-2 text-[#0B6B78] hover:bg-[#E0F2F4]"><Pencil size={17} /></button>
                  <button type="button" disabled={Boolean(deletingId) || saving} onClick={() => void handleAvailabilityDelete(availability)} aria-label="Supprimer l’horaire" className="rounded-lg p-2 text-red-700 hover:bg-red-50"><Trash2 size={17} /></button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h2 className="text-xl font-semibold">Absences</h2><p className="text-sm text-gray-500">Les périodes déclarées ne sont pas proposées aux patients.</p></div>
          {!showUnavailabilityForm && <button type="button" onClick={() => { setUnavailabilityForm(emptyUnavailabilityForm); setEditingUnavailabilityId(null); setShowUnavailabilityForm(true); }} className="inline-flex items-center gap-2 rounded-lg border border-[#0B6B78] px-4 py-2 text-[#0B6B78]"><Plus size={18} /> Déclarer une absence</button>}
        </div>

        {showUnavailabilityForm && (
          <form onSubmit={handleUnavailabilitySubmit} className="grid gap-4 rounded-xl border border-gray-200 bg-white p-5 md:grid-cols-2">
            <h3 className="font-semibold md:col-span-2">{editingUnavailabilityId ? "Modifier l’absence" : "Nouvelle absence"}</h3>
            <label className="flex flex-col gap-1 text-sm">Date
              <input required type="date" value={unavailabilityForm.date} onChange={(event) => setUnavailabilityForm((form) => ({ ...form, date: event.target.value }))} className="rounded-lg border border-gray-300 px-3 py-2" />
            </label>
            <label className="flex items-center gap-2 self-end pb-2 text-sm"><input type="checkbox" checked={unavailabilityForm.isFullDay} onChange={(event) => setUnavailabilityForm((form) => ({ ...form, isFullDay: event.target.checked }))} /> Journée entière</label>
            {!unavailabilityForm.isFullDay && <>
              <label className="flex flex-col gap-1 text-sm">Début
                <input required type="time" value={unavailabilityForm.startTime} onChange={(event) => setUnavailabilityForm((form) => ({ ...form, startTime: event.target.value }))} className="rounded-lg border border-gray-300 px-3 py-2" />
              </label>
              <label className="flex flex-col gap-1 text-sm">Fin
                <input required type="time" value={unavailabilityForm.endTime} onChange={(event) => setUnavailabilityForm((form) => ({ ...form, endTime: event.target.value }))} className="rounded-lg border border-gray-300 px-3 py-2" />
              </label>
            </>}
            <label className="flex flex-col gap-1 text-sm md:col-span-2">Motif (facultatif, 255 caractères maximum)
              <input maxLength={255} value={unavailabilityForm.reason} onChange={(event) => setUnavailabilityForm((form) => ({ ...form, reason: event.target.value }))} className="rounded-lg border border-gray-300 px-3 py-2" />
            </label>
            <div className="flex gap-2 md:col-span-2">
              <button disabled={saving} type="submit" className="rounded-lg bg-[#0B6B78] px-4 py-2 text-white disabled:opacity-60">{saving ? "Enregistrement…" : "Enregistrer"}</button>
              <button disabled={saving} type="button" onClick={resetUnavailabilityForm} className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-4 py-2"><X size={16} /> Annuler</button>
            </div>
          </form>
        )}

        {!currentData ? loading : currentData.unavailabilities.status === "error" ? (
          <div className="rounded-xl bg-white p-5"><p role="alert" className="text-red-700">{currentData.unavailabilities.error.message || "Impossible de charger les absences."}</p><button type="button" onClick={() => setRefresh((value) => value + 1)} className="mt-3 text-[#0B6B78] underline">Réessayer</button></div>
        ) : currentData.unavailabilities.items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white p-6 text-center text-gray-600">Aucune absence déclarée.</div>
        ) : (
          <div className="flex flex-col gap-3">
            {currentData.unavailabilities.items.map((absence) => (
              <article key={absence.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-l-4 border-amber-500 bg-white p-4 shadow-sm">
                <div><h3 className="font-semibold">{dateLabel(absence.date)} · {formatRange(absence.startTime, absence.endTime)}</h3><p className="text-sm text-amber-800">Indisponible{absence.reason ? ` — ${absence.reason}` : ""}</p></div>
                <div className="flex gap-1">
                  <button type="button" disabled={Boolean(deletingId) || saving} onClick={() => beginUnavailabilityEdit(absence)} aria-label="Modifier l’absence" className="rounded-lg p-2 text-[#0B6B78] hover:bg-[#E0F2F4]"><Pencil size={17} /></button>
                  <button type="button" disabled={Boolean(deletingId) || saving} onClick={() => void handleUnavailabilityDelete(absence)} aria-label="Supprimer l’absence" className="rounded-lg p-2 text-red-700 hover:bg-red-50"><Trash2 size={17} /></button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
