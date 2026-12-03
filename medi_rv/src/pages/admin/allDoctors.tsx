import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Eye,
  Funnel,
  RefreshCcw,
  RotateCcw,
  Search,
  Stethoscope,
  UserCheck,
  UserX,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import InitialName from "../../components/initialName";
import { useBodyScrollLock } from "../../hooks/useBodyScrollLock";
import { toApiError, type ApiError } from "../../services/api";
import { adminService } from "../../services/admin.service";
import type {
  DoctorApplication,
  DoctorApplicationStatus,
} from "../../types/admin";

type StatusFilter = DoctorApplicationStatus | "all";
type ApplicationActionRequest =
  | { application: DoctorApplication; action: "approve" | "reopen" }
  | {
      application: DoctorApplication;
      action: "reject";
      rejectionReason: string;
    };

type ApplicationsLoadState =
  | {
      requestKey: string;
      status: "loaded";
      applications: DoctorApplication[];
    }
  | { requestKey: string; status: "error"; error: ApiError };

const applicationStatuses: DoctorApplicationStatus[] = [
  "pending",
  "approved",
  "rejected",
];

const emptyApplications: DoctorApplication[] = [];

const statusPresentation: Record<
  DoctorApplicationStatus,
  { label: string; style: string }
> = {
  approved: {
    label: "Approuvé",
    style: "bg-[#E0F2F4] text-[#0B6B78] border border-[#0B6B78]",
  },
  pending: {
    label: "En attente",
    style: "bg-[#FFFBEB] text-[#BB4D00] border border-[#BB4D00]",
  },
  rejected: {
    label: "Rejeté",
    style: "bg-[#FCF4F4] text-[#C8322A] border border-[#C8322A]",
  },
};

function isStatusFilter(value: string): value is StatusFilter {
  return (
    value === "all" ||
    applicationStatuses.some((status) => status === value)
  );
}

function getErrorMessage(error: ApiError): string {
  if (error.status === 401) {
    return "Votre session a expiré. Veuillez vous reconnecter.";
  }
  if (error.status === 403) {
    return "L’accès à cette liste est réservé aux administrateurs.";
  }
  if (error.status === null) {
    return "Impossible de joindre le serveur. Vérifiez votre connexion puis réessayez.";
  }
  return error.message || "Impossible de charger les candidatures.";
}

function getActionErrorMessage(error: ApiError): string {
  if (error.status === 401) {
    return "Votre session a expiré. Veuillez vous reconnecter.";
  }
  if (error.status === 403) {
    return "Seuls les administrateurs peuvent traiter ces candidatures.";
  }
  if (error.status === 404) {
    return "Cette candidature est introuvable. Actualisez la liste puis réessayez.";
  }
  if (error.status === 409) {
    return (
      error.message ||
      "Le statut de cette candidature a changé. Actualisez la liste puis réessayez."
    );
  }
  if (error.status === null) {
    return "Impossible de joindre le serveur. Vérifiez votre connexion puis réessayez.";
  }
  return error.message || "La décision n’a pas pu être enregistrée.";
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Date indisponible";
  }

  return date.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const AllAdminDoctor = () => {
  const [selectedStatus, setSelectedStatus] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [selectedApplication, setSelectedApplication] =
    useState<DoctorApplication | null>(null);
  const [rejectionTarget, setRejectionTarget] =
    useState<DoctorApplication | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [activeActionDoctorId, setActiveActionDoctorId] = useState<
    string | null
  >(null);
  const [retryCount, setRetryCount] = useState(0);
  const [loadState, setLoadState] = useState<ApplicationsLoadState | null>(
    null,
  );
  useBodyScrollLock(rejectionTarget !== null);
  const requestKey = `${selectedStatus}:${retryCount}`;
  const currentLoadState =
    loadState?.requestKey === requestKey ? loadState : null;
  const isLoading = currentLoadState === null;
  const error =
    currentLoadState?.status === "error" ? currentLoadState.error : null;
  const applications =
    currentLoadState?.status === "loaded"
      ? currentLoadState.applications
      : emptyApplications;

  useEffect(() => {
    let isCurrentRequest = true;

    const request =
      selectedStatus === "all"
        ? Promise.all(
            applicationStatuses.map((status) =>
              adminService.getDoctorApplications(status),
            ),
          ).then((groups) =>
            groups
              .flat()
              .sort(
                (left, right) =>
                  new Date(left.profile.createdAt).getTime() -
                  new Date(right.profile.createdAt).getTime(),
              ),
          )
        : adminService.getDoctorApplications(selectedStatus);

    void request
      .then((result) => {
        if (isCurrentRequest) {
          setLoadState({ requestKey, status: "loaded", applications: result });
        }
      })
      .catch((requestError: unknown) => {
        if (isCurrentRequest) {
          setLoadState({
            requestKey,
            status: "error",
            error: toApiError(requestError),
          });
        }
      });

    return () => {
      isCurrentRequest = false;
    };
  }, [requestKey, retryCount, selectedStatus]);

  const filteredApplications = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("fr");
    if (!normalizedSearch) {
      return applications;
    }

    return applications.filter(({ account, profile }) =>
      [
        account.firstName,
        account.lastName,
        account.email,
        profile.specialty,
        profile.city,
      ].some((value) => value.toLocaleLowerCase("fr").includes(normalizedSearch)),
    );
  }, [applications, search]);

  const handleStatusChange = (value: string) => {
    if (isStatusFilter(value)) {
      setSelectedStatus(value);
      setSelectedApplication(null);
    }
  };

  const handleReset = () => {
    setSearch("");
    handleStatusChange("all");
  };

  const submitAction = async (request: ApplicationActionRequest) => {
    const { application, action } = request;
    const doctorId = application.profile.id;
    setActiveActionDoctorId(doctorId);

    try {
      if (action === "approve") {
        await adminService.approveDoctorApplication(doctorId);
        toast.success("La candidature a été approuvée.");
      } else if (action === "reject") {
        await adminService.rejectDoctorApplication(
          doctorId,
          request.rejectionReason,
        );
        toast.success("La candidature a été rejetée.");
      } else {
        await adminService.reopenDoctorApplication(doctorId);
        toast.success("La candidature a été rouverte.");
      }

      setSelectedApplication(null);
      setRejectionTarget(null);
      setRejectionReason("");
      setRetryCount((count) => count + 1);
    } catch (actionError: unknown) {
      toast.error(getActionErrorMessage(toApiError(actionError)));
    } finally {
      setActiveActionDoctorId(null);
    }
  };

  const handleApprove = (application: DoctorApplication) => {
    const fullName = `${application.account.firstName} ${application.account.lastName}`;
    if (window.confirm(`Confirmer l’approbation de la candidature de ${fullName} ?`)) {
      void submitAction({ application, action: "approve" });
    }
  };

  const handleReopen = (application: DoctorApplication) => {
    const fullName = `${application.account.firstName} ${application.account.lastName}`;
    if (window.confirm(`Confirmer la réouverture de la candidature de ${fullName} ?`)) {
      void submitAction({ application, action: "reopen" });
    }
  };

  const handleRejectSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!rejectionTarget) {
      return;
    }

    const cleanedReason = rejectionReason.trim();
    if (!cleanedReason) {
      toast.error("Veuillez saisir un motif de rejet.");
      return;
    }

    const fullName = `${rejectionTarget.account.firstName} ${rejectionTarget.account.lastName}`;
    if (
      window.confirm(
        `Confirmer le rejet de la candidature de ${fullName} avec le motif : "${cleanedReason}" ?`,
      )
    ) {
      void submitAction({
        application: rejectionTarget,
        action: "reject",
        rejectionReason: cleanedReason,
      });
    }
  };

  return (
    <div className="flex flex-col gap-5 py-8 px-6 md:px-8 md:py-10">
      <div className="flex flex-col gap-4 md:flex-row md:justify-between md:items-center">
        <div className="flex flex-col space-y-4">
          <h2 className="font-bold text-2xl">Professionnels de santé</h2>
          <p className="text-gray-500">
            {isLoading
              ? "Chargement des dossiers…"
              : error
                ? "Les dossiers n’ont pas pu être chargés."
              : `${filteredApplications.length} dossier${filteredApplications.length === 1 ? "" : "s"} affiché${filteredApplications.length === 1 ? "" : "s"}`}
          </p>
        </div>
        <Link
          to="/admin/setting"
          className="rounded-2xl bg-[#0B6B78] text-white flex items-center gap-2 justify-center p-3 hover:opacity-90 transition-colors duration-150 ease-in"
        >
          <Stethoscope />
          <p>Ajouter un médecin</p>
        </Link>
      </div>

      <div className="flex flex-col gap-4 md:flex-row md:justify-between md:items-center">
        <div className="flex gap-2 items-center p-2 bg-white rounded-xl md:w-1/2">
          <Search size={15} className="text-gray-500" />
          <input
            type="text"
            name="search"
            id="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Rechercher par prénom, nom, email, spécialité ou ville"
            className="outline-0 flex-1"
          />
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 p-2 rounded-lg border border-gray-300">
            <Funnel className="text-gray-500" />
            <select
              name="statut"
              id="statut"
              value={selectedStatus}
              onChange={(event) => handleStatusChange(event.target.value)}
            >
              <option value="all">Tous les statuts</option>
              <option value="approved">Approuvé</option>
              <option value="pending">En attente</option>
              <option value="rejected">Rejeté</option>
            </select>
          </div>
          <button
            type="button"
            className="p-2 rounded-lg border border-gray-300"
            onClick={handleReset}
            aria-label="Réinitialiser la recherche et les filtres"
          >
            <RefreshCcw />
          </button>
        </div>
      </div>

      <div>
        <table className="bg-white leading-loose shadow-sm/30 rounded-2xl overflow-x-scroll flex flex-col">
          <thead>
            <tr className="grid grid-cols-4 gap-3 py-4 bg-gray-200 rounded-t-2xl w-300 md:w-full">
              <th>Nom</th>
              <th>Spécialité</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr className="grid grid-cols-4 gap-3 py-4 w-300 md:w-full">
                <td colSpan={4} className="col-span-4 text-center text-gray-500">
                  Chargement des candidatures…
                </td>
              </tr>
            ) : error ? (
              <tr className="grid grid-cols-4 gap-3 py-4 w-300 md:w-full">
                <td
                  colSpan={4}
                  className="col-span-4 flex flex-col items-center gap-3 text-center text-red-700"
                  role="alert"
                >
                  <p>{getErrorMessage(error)}</p>
                  <button
                    type="button"
                    className="rounded-lg border border-[#0B6B78] px-4 py-2 font-semibold text-[#0B6B78]"
                    onClick={() => setRetryCount((count) => count + 1)}
                  >
                    Réessayer
                  </button>
                </td>
              </tr>
            ) : filteredApplications.length === 0 ? (
              <tr className="grid grid-cols-4 gap-3 py-4 w-300 md:w-full">
                <td colSpan={4} className="col-span-4 text-center text-gray-500">
                  {applications.length === 0
                    ? "Aucune candidature pour ce statut."
                    : "Aucun dossier ne correspond à votre recherche."}
                </td>
              </tr>
            ) : (
              filteredApplications.map((application) => {
                const { account, profile } = application;
                const status = statusPresentation[profile.status];

                return (
                  <tr
                    key={profile.id}
                    className="grid grid-cols-4 gap-3 py-4 rounded-t-2xl w-300 md:w-full"
                  >
                    <td className="flex items-center gap-2 justify-center">
                      <InitialName
                        firstName={account.firstName}
                        bgAndTextStyle="text-[#0B6B78] bg-[#E0F2F4] rounded-lg"
                        lastName={account.lastName}
                      />
                      <div>
                        <p className="font-semibold">
                          Dr {account.firstName} {account.lastName}
                        </p>
                        <p className="text-sm text-gray-400 font-light">
                          {account.email}
                        </p>
                      </div>
                    </td>
                    <td className="p-1 flex flex-col justify-center items-center rounded-lg capitalize">
                      <p className="font-semibold">{profile.specialty}</p>
                      <p className="font-light text-sm">{profile.city}</p>
                    </td>
                    <td className="flex justify-center items-center">
                      <p
                        className={`${status.style} rounded-full px-3 text-center`}
                      >
                        {status.label}
                      </p>
                    </td>
                    <td className="flex items-center gap-2 justify-center">
                      <button
                        type="button"
                        className="flex items-center gap-1 text-[#0B6B78] font-semibold"
                        onClick={() => setSelectedApplication(application)}
                      >
                        <Eye size={15} />
                        <span>Voir</span>
                      </button>
                      {profile.status === "pending" && (
                        <>
                          <button
                            type="button"
                            className="flex items-center gap-1 rounded-lg bg-[#ECFDF5] px-2 py-1 text-sm font-semibold text-[#007A55] disabled:cursor-not-allowed disabled:opacity-50"
                            onClick={() => handleApprove(application)}
                            disabled={activeActionDoctorId !== null}
                          >
                            <UserCheck size={15} />
                            <span>
                              {activeActionDoctorId === profile.id
                                ? "Envoi…"
                                : "Approuver"}
                            </span>
                          </button>
                          <button
                            type="button"
                            className="flex items-center gap-1 rounded-lg border border-[#CB3D36] bg-[#FEF2F2] px-2 py-1 text-sm font-semibold text-[#CB3D36] disabled:cursor-not-allowed disabled:opacity-50"
                            onClick={() => {
                              setRejectionTarget(application);
                              setRejectionReason("");
                            }}
                            disabled={activeActionDoctorId !== null}
                          >
                            <UserX size={15} />
                            <span>Rejeter</span>
                          </button>
                        </>
                      )}
                      {profile.status === "rejected" && (
                        <button
                          type="button"
                          className="flex items-center gap-1 rounded-lg border border-[#007A55] bg-[#ECFDF5] px-2 py-1 text-sm font-semibold text-[#007A55] disabled:cursor-not-allowed disabled:opacity-50"
                          onClick={() => handleReopen(application)}
                          disabled={activeActionDoctorId !== null}
                        >
                          <RotateCcw size={15} />
                          <span>
                            {activeActionDoctorId === profile.id
                              ? "Envoi…"
                              : "Réouvrir"}
                          </span>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>

        {selectedApplication && (
          <section
            aria-label="Détails de la candidature"
            className="my-6 flex flex-col divide-y divide-gray-200 bg-white px-6 py-8 leading-loose rounded-2xl shad-sm/35"
          >
            <div className="flex justify-between items-center py-4">
              <div className="flex items-center gap-2">
                <InitialName
                  firstName={selectedApplication.account.firstName}
                  bgAndTextStyle="rounded-lg bg-[#E0F2F4] text-[#0B6B78]"
                  lastName={selectedApplication.account.lastName}
                />
                <div>
                  <p className="font-semibold">
                    {selectedApplication.account.firstName}{" "}
                    {selectedApplication.account.lastName}
                  </p>
                  <p className="text-gray-600 text-sm">
                    {selectedApplication.account.email}
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="p-1 rounded-lg bg-gray-200 text-gray-600 flex justify-center items-center size-8 cursor-pointer"
                onClick={() => setSelectedApplication(null)}
                aria-label="Fermer les détails"
              >
                <X />
              </button>
            </div>
            <div className="py-3">
              <p className="text-sm text-gray-500 font-light uppercase">
                Statut de la candidature
              </p>
              <p
                className={`${statusPresentation[selectedApplication.profile.status].style} inline-block rounded-full px-3`}
              >
                {statusPresentation[selectedApplication.profile.status].label}
              </p>
            </div>
            <div className="py-3">
              <p className="text-sm text-gray-500 font-light uppercase">
                Établissement
              </p>
              <p className="font-semibold">
                {selectedApplication.profile.establishmentName}
              </p>
            </div>
            <div className="py-3">
              <p className="text-sm text-gray-500 font-light uppercase">
                Spécialité
              </p>
              <p className="font-semibold">
                {selectedApplication.profile.specialty}
              </p>
            </div>
            <div className="py-3">
              <p className="text-sm text-gray-500 font-light uppercase">
                Adresse
              </p>
              <p className="font-semibold">
                {selectedApplication.profile.address},{" "}
                {selectedApplication.profile.city}
              </p>
            </div>
            <div className="py-3">
              <p className="text-sm text-gray-500 font-light uppercase">
                Numéro professionnel
              </p>
              <p className="font-semibold">
                {selectedApplication.profile.professionalNumber}
              </p>
            </div>
            <div className="py-3">
              <p className="text-sm text-gray-500 font-light uppercase">
                Inscription
              </p>
              <p className="font-semibold">
                {formatDate(selectedApplication.profile.createdAt)}
              </p>
            </div>
            {selectedApplication.profile.rejectionReason && (
              <div className="py-3">
                <p className="text-sm text-gray-500 font-light uppercase">
                  Motif du rejet
                </p>
                <p className="font-semibold">
                  {selectedApplication.profile.rejectionReason}
                </p>
              </div>
            )}
          </section>
        )}
      </div>
      {rejectionTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="rejection-dialog-title"
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
            onSubmit={handleRejectSubmit}
          >
            <h3
              id="rejection-dialog-title"
              className="text-xl font-bold text-[#0D2E35]"
            >
              Rejeter la candidature
            </h3>
            <p className="mt-2 text-sm text-gray-600">
              Indiquez le motif pour{" "}
              <span className="font-semibold">
                {rejectionTarget.account.firstName}{" "}
                {rejectionTarget.account.lastName}
              </span>
              .
            </p>
            <textarea
              value={rejectionReason}
              onChange={(event) => setRejectionReason(event.target.value)}
              className="mt-4 min-h-32 w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-[#0B6B78]"
              placeholder="Motif du rejet"
              maxLength={2000}
              required
              disabled={activeActionDoctorId !== null}
            />
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700 disabled:opacity-50"
                onClick={() => {
                  setRejectionTarget(null);
                  setRejectionReason("");
                }}
                disabled={activeActionDoctorId !== null}
              >
                Annuler
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#CB3D36] px-4 py-2 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                disabled={activeActionDoctorId !== null}
              >
                {activeActionDoctorId === rejectionTarget.profile.id
                  ? "Envoi…"
                  : "Confirmer le rejet"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default AllAdminDoctor;
