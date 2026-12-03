import { useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../context/useAuth";
import { ApiError, toApiError } from "../../services/api";
import { serviceService } from "../../services/service.service";
import type { DoctorService } from "../../types/doctor";
import DoctorStatLoader from "../../components/doctor/doctorStatLoader";

type ServicePayload = Omit<DoctorService, "id" | "doctorId">;
type ServiceState =
  | { status: "loading"; key: string }
  | { status: "loaded"; key: string; services: DoctorService[] }
  | { status: "error"; key: string; error: ApiError };

const MAX_INTEGER = 2_147_483_647;

function money(value: number): string {
  return `${new Intl.NumberFormat("fr-FR").format(value)} FCFA`;
}

export default function DoctorServices() {
  const { user } = useAuth();
  const [state, setState] = useState<ServiceState | null>(null);
  const [retry, setRetry] = useState(0);
  const [refresh, setRefresh] = useState(0);
  const [editing, setEditing] = useState<DoctorService | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState("");
  const [price, setPrice] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const key = `${user?.id ?? ""}:${retry}:${refresh}`;

  useEffect(() => {
    if (!user?.id || user.role !== "doctor" || user.doctorStatus !== "approved")
      return;
    let current = true;
    void serviceService
      .getMine()
      .then((services) => {
        if (current) setState({ status: "loaded", key, services });
      })
      .catch((error: unknown) => {
        if (current)
          setState({ status: "error", key, error: toApiError(error) });
      });
    return () => {
      current = false;
    };
  }, [key, user?.doctorStatus, user?.id, user?.role]);

  const resetForm = () => {
    setEditing(null);
    setIsCreating(false);
    setName("");
    setDescription("");
    setDuration("");
    setPrice("");
  };

  const beginCreate = () => {
    resetForm();
    setIsCreating(true);
  };

  const beginEdit = (service: DoctorService) => {
    setEditing(service);
    setIsCreating(false);
    setName(service.name);
    setDescription(service.description ?? "");
    setDuration(String(service.duration));
    setPrice(String(service.price));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving) return;
    const normalizedName = name.trim();
    const durationValue = Number(duration);
    const priceValue = Number(price);
    if (!normalizedName || normalizedName.length > 150) {
      toast.error(
        "Le nom est obligatoire et doit contenir au maximum 150 caractères.",
      );
      return;
    }
    if (
      !Number.isInteger(durationValue) ||
      durationValue < 1 ||
      durationValue > MAX_INTEGER
    ) {
      toast.error("La durée doit être un entier supérieur ou égal à 1 minute.");
      return;
    }
    if (
      !Number.isInteger(priceValue) ||
      priceValue < 0 ||
      priceValue > MAX_INTEGER
    ) {
      toast.error("Le tarif doit être un entier positif ou nul en FCFA.");
      return;
    }

    const payload: ServicePayload = {
      name: normalizedName,
      description: description.trim() || null,
      duration: durationValue,
      price: priceValue,
    };
    setIsSaving(true);
    try {
      if (editing) {
        await serviceService.update(editing.id, payload);
        toast.success("Le service a été modifié.");
      } else {
        await serviceService.create(payload);
        toast.success("Le service a été créé.");
      }
      resetForm();
      setRefresh((count) => count + 1);
    } catch (error) {
      const apiError = toApiError(error);
      toast.error(apiError.message || "Impossible d’enregistrer le service.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (service: DoctorService) => {
    if (deletingId) return;
    const confirmed = window.confirm(
      `Supprimer « ${service.name} » ? Un service associé à un rendez-vous ne peut pas être supprimé.`,
    );
    if (!confirmed) return;
    setDeletingId(service.id);
    try {
      await serviceService.delete(service.id);
      toast.success("Le service a été supprimé.");
      if (editing?.id === service.id) resetForm();
      setRefresh((count) => count + 1);
    } catch (error) {
      const apiError = toApiError(error);
      toast.error(apiError.message || "Impossible de supprimer ce service.");
    } finally {
      setDeletingId(null);
    }
  };

  if (!user || user.role !== "doctor" || user.doctorStatus !== "approved") {
    return (
      <p role="alert" className="text-[#C8322A]">
        Votre compte ne permet pas l’accès à la gestion des services.
      </p>
    );
  }

  const currentState = state?.key === key ? state : null;

  return (
    <section className="mx-auto px-2 flex max-w-5xl flex-col gap-6 text-[#0D2E35]">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">Mes services</h1>
          <p className="mt-1 text-sm text-gray-500">
            Gérez les consultations proposées à vos patients.
          </p>
        </div>
        {!isCreating && !editing && (
          <button
            type="button"
            onClick={beginCreate}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0B6B78] px-4 py-2 font-medium text-white hover:bg-[#095762]"
          >
            <Plus size={18} /> Nouveau service
          </button>
        )}
      </header>

      {(isCreating || editing) && (
        <form
          onSubmit={handleSubmit}
          className="grid gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm md:grid-cols-2"
        >
          <h2 className="text-lg font-semibold md:col-span-2">
            {editing ? "Modifier le service" : "Créer un service"}
          </h2>
          <label className="flex flex-col gap-1 text-sm font-medium">
            Nom du service
            <input
              required
              maxLength={150}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 font-normal"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            Description (facultatif)
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={3}
              className="rounded-lg border border-gray-300 px-3 py-2 font-normal"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            Durée (minutes)
            <input
              required
              type="number"
              min={1}
              max={MAX_INTEGER}
              step={1}
              value={duration}
              onChange={(event) => setDuration(event.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 font-normal"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            Tarif (FCFA)
            <input
              required
              type="number"
              min={0}
              max={MAX_INTEGER}
              step={1}
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 font-normal"
            />
          </label>
          <div className="flex flex-wrap gap-3 md:col-span-2">
            <button
              disabled={isSaving}
              type="submit"
              className="rounded-lg bg-[#0B6B78] px-4 py-2 text-white disabled:opacity-60"
            >
              {isSaving
                ? "Enregistrement…"
                : editing
                  ? "Enregistrer les modifications"
                  : "Créer le service"}
            </button>
            <button
              disabled={isSaving}
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-4 py-2"
            >
              <X size={16} /> Annuler
            </button>
          </div>
        </form>
      )}

      {!currentState || currentState.status === "loading" ? (
        <DoctorStatLoader/>
      ) : currentState.status === "error" ? (
        <div className="flex flex-col items-start gap-3 rounded-xl bg-white p-6">
          <p role="alert" className="text-[#C8322A]">
            {currentState.error.message ||
              "Impossible de charger vos services."}
          </p>
          <button
            type="button"
            onClick={() => setRetry((count) => count + 1)}
            className="rounded-lg border border-[#0B6B78] px-4 py-2 text-[#0B6B78]"
          >
            Réessayer
          </button>
        </div>
      ) : currentState.services.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center text-gray-600">
          Vous n’avez pas encore créé de service.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {currentState.services.map((service) => (
            <article
              key={service.id}
              className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div>
                <h2 className="text-lg font-semibold">{service.name}</h2>
                {service.description && (
                  <p className="mt-2 whitespace-pre-wrap text-sm text-gray-600">
                    {service.description}
                  </p>
                )}
                <p className="mt-3 text-sm">
                  Durée : {service.duration} min{" "}
                  <span className="px-2 text-gray-300">|</span> Tarif :{" "}
                  {money(service.price)}
                </p>
              </div>
              <div className="mt-auto flex gap-2">
                <button
                  type="button"
                  onClick={() => beginEdit(service)}
                  disabled={Boolean(deletingId) || isSaving}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#0B6B78] px-3 py-2 text-sm text-[#0B6B78] disabled:opacity-50"
                >
                  <Pencil size={16} /> Modifier
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(service)}
                  disabled={Boolean(deletingId) || isSaving}
                  className="inline-flex items-center gap-2 rounded-lg border border-red-300 px-3 py-2 text-sm text-red-700 disabled:opacity-50"
                >
                  <Trash2 size={16} />{" "}
                  {deletingId === service.id ? "Suppression…" : "Supprimer"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
