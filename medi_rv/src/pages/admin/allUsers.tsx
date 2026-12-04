import { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Funnel,
  RefreshCcw,
  Search,
  UserRoundPlus,
  UserRoundX,
  UserRoundCheck,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import InitialName from "../../components/initialName";
import { useAuth } from "../../context/useAuth";
import { adminService } from "../../services/admin.service";
import { toApiError, type ApiError } from "../../services/api";
import type {
  AdminUser,
  AdminUserListParams,
} from "../../types/admin";
import type { UserRole } from "../../types/auth";

type RoleFilter = UserRole | "all";
type ActiveFilter = "all" | "active" | "inactive";

type UsersLoadState =
  | {
      requestKey: string;
      status: "loaded";
      users: AdminUser[];
      total: number;
      totalPages: number;
    }
  | { requestKey: string; status: "error"; error: ApiError };

const PAGE_LIMIT = 20;
const emptyUsers: AdminUser[] = [];

const roleLabels: Record<UserRole, string> = {
  patient: "Patient",
  doctor: "Médecin",
  admin: "Administrateur",
};

const roleStyles: Record<UserRole, string> = {
  patient: "bg-[#E0F2F4] text-[#0B6B78]",
  doctor: "bg-[#F0EBFE] text-[#8228EA]",
  admin: "bg-[#F1F5F9] text-[#46556A]",
};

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
  return error.message || "Impossible de charger les utilisateurs.";
}

function getActionErrorMessage(error: ApiError): string {
  if (error.status === 401) {
    return "Votre session a expiré. Veuillez vous reconnecter.";
  }
  if (error.status === 403) {
    return "Vous ne pouvez pas modifier le statut de votre propre compte.";
  }
  if (error.status === 404) {
    return "Cet utilisateur est introuvable. Actualisez la liste puis réessayez.";
  }
  if (error.status === null) {
    return "Impossible de joindre le serveur. Vérifiez votre connexion puis réessayez.";
  }
  return error.message || "Le statut du compte n’a pas pu être modifié.";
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

const AllUsers = () => {
  const { user: currentUser } = useAuth();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>("all");
  const [page, setPage] = useState(1);
  const [retryCount, setRetryCount] = useState(0);
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [activeActionUserId, setActiveActionUserId] = useState<string | null>(
    null,
  );
  const [loadState, setLoadState] = useState<UsersLoadState | null>(null);

  const params = useMemo<AdminUserListParams>(
    () => ({
      page,
      limit: PAGE_LIMIT,
      ...(search.trim() ? { search: search.trim() } : {}),
      ...(roleFilter === "all" ? {} : { role: roleFilter }),
      ...(activeFilter === "all"
        ? {}
        : { isActive: activeFilter === "active" }),
    }),
    [activeFilter, page, roleFilter, search],
  );
  const requestKey = JSON.stringify([params, retryCount]);
  const currentLoadState =
    loadState?.requestKey === requestKey ? loadState : null;
  const isLoading = currentLoadState === null;
  const error =
    currentLoadState?.status === "error" ? currentLoadState.error : null;
  const users =
    currentLoadState?.status === "loaded"
      ? currentLoadState.users
      : emptyUsers;
  const total =
    currentLoadState?.status === "loaded" ? currentLoadState.total : 0;
  const totalPages =
    currentLoadState?.status === "loaded" ? currentLoadState.totalPages : 0;

  useEffect(() => {
    let isCurrentRequest = true;

    void adminService
      .getUsers(params)
      .then((response) => {
        if (!isCurrentRequest) {
          return;
        }

        const lastAvailablePage = Math.max(response.totalPages, 1);
        if (page > lastAvailablePage) {
          setPage(lastAvailablePage);
          return;
        }

        setLoadState({
          requestKey,
          status: "loaded",
          users: response.data,
          total: response.total,
          totalPages: response.totalPages,
        });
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
  }, [page, params, requestKey]);

  const resetFilters = () => {
    setSearch("");
    setRoleFilter("all");
    setActiveFilter("all");
    setPage(1);
    setSelectedUser(null);
  };

  const toggleUserStatus = async (target: AdminUser) => {
    if (target.id === currentUser?.id) {
      toast.error("Vous ne pouvez pas modifier le statut de votre propre compte.");
      return;
    }

    const nextIsActive = !target.isActive;
    const action = nextIsActive ? "réactiver" : "désactiver";
    if (
      !window.confirm(
        `Confirmer la demande pour ${action} le compte de ${target.firstName} ${target.lastName} ?`,
      )
    ) {
      return;
    }

    setActiveActionUserId(target.id);
    try {
      await adminService.updateUserStatus(target.id, nextIsActive);
      toast.success(
        nextIsActive
          ? "Le compte a été réactivé."
          : "Le compte a été désactivé.",
      );
      setSelectedUser(null);
      setRetryCount((count) => count + 1);
    } catch (actionError: unknown) {
      toast.error(getActionErrorMessage(toApiError(actionError)));
    } finally {
      setActiveActionUserId(null);
    }
  };

  return (
    <div className="flex flex-col gap-5 py-8 px-6 md:px-8 md:py-10">
      <div className="flex flex-col gap-4 md:flex-row md:justify-between md:items-center">
        <div className="flex flex-col space-y-4">
          <h2 className="font-bold text-2xl">Tous les utilisateurs</h2>
          <p className="text-gray-500">
            {isLoading
              ? "Chargement des utilisateurs…"
              : error
                ? "Les utilisateurs n’ont pas pu être chargés."
                : `${total} compte${total === 1 ? "" : "s"} enregistré${total === 1 ? "" : "s"}`}
          </p>
        </div>
        <Link
          to="/admin/setting"
          className="rounded-2xl bg-[#0B6B78] text-white flex items-center gap-2 justify-center p-3 hover:opacity-90 transition-colors duration-150 ease-in"
        >
          <UserRoundPlus />
          <p>Ajouter un utilisateur</p>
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
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
              setSelectedUser(null);
            }}
            placeholder="Rechercher par prénom, nom ou email"
            className="outline-0 flex-1"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 p-2 rounded-lg border border-gray-300">
            <Funnel className="text-gray-500" />
            <select
              name="role"
              id="role"
              value={roleFilter}
              onChange={(event) => {
                const role = event.target.value;
                if (
                  role === "all" ||
                  role === "patient" ||
                  role === "doctor" ||
                  role === "admin"
                ) {
                  setRoleFilter(role);
                  setPage(1);
                  setSelectedUser(null);
                }
              }}
            >
              <option value="all">Tous les rôles</option>
              <option value="patient">Patients</option>
              <option value="doctor">Médecins</option>
              <option value="admin">Administrateurs</option>
            </select>
          </div>
          <select
            name="isActive"
            id="isActive"
            value={activeFilter}
            onChange={(event) => {
              const status = event.target.value;
              if (
                status === "all" ||
                status === "active" ||
                status === "inactive"
              ) {
                setActiveFilter(status);
                setPage(1);
                setSelectedUser(null);
              }
            }}
            className="rounded-lg border border-gray-300 p-2"
          >
            <option value="all">Tous les statuts</option>
            <option value="active">Actifs</option>
            <option value="inactive">Inactifs</option>
          </select>
          <button
            type="button"
            className="p-2 rounded-lg border border-gray-300"
            onClick={resetFilters}
            aria-label="Réinitialiser la recherche et les filtres"
          >
            <RefreshCcw />
          </button>
        </div>
      </div>

      <div>
        <table className="bg-white leading-loose shadow-sm/30 rounded-2xl overflow-x-scroll flex flex-col">
          <thead>
            <tr className="grid grid-cols-5 gap-3 py-4 bg-gray-200 rounded-t-2xl w-300 md:w-full">
              <th>Nom</th>
              <th>Email</th>
              <th>Rôle</th>
              <th>Statut du compte</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr className="grid grid-cols-5 gap-3 py-4 w-300 md:w-full">
                <td
                  colSpan={5}
                  className="col-span-5 text-center text-gray-500"
                  role="status"
                >
                  Chargement des utilisateurs…
                </td>
              </tr>
            ) : error ? (
              <tr className="grid grid-cols-5 gap-3 py-4 w-300 md:w-full">
                <td
                  colSpan={5}
                  className="col-span-5 flex flex-col items-center gap-3 text-center text-red-700"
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
            ) : users.length === 0 ? (
              <tr className="grid grid-cols-5 gap-3 py-4 w-300 md:w-full">
                <td
                  colSpan={5}
                  className="col-span-5 text-center text-gray-500"
                >
                  Aucun utilisateur ne correspond à ces critères.
                </td>
              </tr>
            ) : (
              users.map((account) => {
                const isCurrentUser = account.id === currentUser?.id;
                const isActionPending =
                  activeActionUserId === account.id;
                const statusStyle = account.isActive
                  ? "bg-[#ECFDF5] text-[#007A55] border border-[#007A55]"
                  : "bg-[#FCF4F4] text-[#C8322A] border border-[#C8322A]";

                return (
                  <tr
                    key={account.id}
                    className="grid grid-cols-5 gap-3 py-4 rounded-t-2xl w-300 md:w-full px-4"
                  >
                    <td className="flex items-center gap-2 justify-center">
                      <InitialName
                        firstName={account.firstName}
                        bgAndTextStyle="text-[#0B6B78] bg-[#E0F2F4] rounded-lg"
                        lastName={account.lastName}
                      />
                      <div>
                        <p className="font-semibold">
                          {account.firstName} {account.lastName}
                        </p>
                        <p className="text-sm text-gray-400 font-light">
                          {account.id}
                        </p>
                      </div>
                    </td>
                    <td className="justify-center text-gray-500 flex items-center">
                      {account.email}
                    </td>
                    <td
                      className={`text-center p-1 flex justify-center items-center rounded-lg ${roleStyles[account.role]}`}
                    >
                      {roleLabels[account.role]}
                    </td>
                    <td className="flex justify-center items-center">
                      <span
                        className={`${statusStyle} rounded-full px-3 text-center`}
                      >
                        {account.isActive ? "Actif" : "Inactif"}
                      </span>
                    </td>
                    <td className="flex flex-wrap items-center gap-2 justify-center">
                      <button
                        type="button"
                        className="flex items-center gap-1 text-[#0B6B78] font-semibold"
                        onClick={() => setSelectedUser(account)}
                      >
                        <Eye size={15} />
                        <span>Voir</span>
                      </button>
                      {isCurrentUser ? (
                        <span className="text-xs text-gray-500">
                          Compte connecté
                        </span>
                      ) : (
                        <button
                          type="button"
                          className={`flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${
                            account.isActive
                              ? "border border-[#CB3D36] bg-[#FEF2F2] text-[#CB3D36]"
                              : "border border-[#007A55] bg-[#ECFDF5] text-[#007A55]"
                          }`}
                          onClick={() => void toggleUserStatus(account)}
                          disabled={activeActionUserId !== null}
                        >
                          {account.isActive ? (
                            <UserRoundX size={15} />
                          ) : (
                            <UserRoundCheck size={15} />
                          )}
                          <span>
                            {isActionPending
                              ? "Mise à jour…"
                              : account.isActive
                                ? "Désactiver"
                                : "Réactiver"}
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

        {!isLoading && !error && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-gray-500">
              {total === 0
                ? "Aucun compte"
                : `${total} compte${total === 1 ? "" : "s"} au total`}
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="rounded-lg border border-gray-300 p-2 disabled:cursor-not-allowed disabled:opacity-50"
                onClick={() => {
                  setPage((currentPage) => currentPage - 1);
                  setSelectedUser(null);
                }}
                disabled={page <= 1}
                aria-label="Page précédente"
              >
                <ChevronLeft size={18} />
              </button>
              <span className="text-sm text-gray-600">
                {totalPages === 0
                  ? "Page 0 sur 0"
                  : `Page ${page} sur ${totalPages}`}
              </span>
              <button
                type="button"
                className="rounded-lg border border-gray-300 p-2 disabled:cursor-not-allowed disabled:opacity-50"
                onClick={() => {
                  setPage((currentPage) => currentPage + 1);
                  setSelectedUser(null);
                }}
                disabled={totalPages === 0 || page >= totalPages}
                aria-label="Page suivante"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}

        {selectedUser && (
          <section
            aria-label="Détails du compte utilisateur"
            className="my-6 flex flex-col divide-y divide-gray-200 bg-white px-6 py-8 leading-loose rounded-2xl shad-sm/35"
          >
            <div className="flex justify-between items-center py-4">
              <div className="flex items-center gap-2">
                <InitialName
                  firstName={selectedUser.firstName}
                  bgAndTextStyle="rounded-lg bg-[#E0F2F4] text-[#0B6B78]"
                  lastName={selectedUser.lastName}
                />
                <div>
                  <p className="font-semibold">
                    {selectedUser.firstName} {selectedUser.lastName}
                  </p>
                  <p className="text-gray-600 text-sm">{selectedUser.email}</p>
                </div>
              </div>
              <button
                type="button"
                className="p-1 rounded-lg bg-gray-200 text-gray-600 flex justify-center items-center size-8"
                onClick={() => setSelectedUser(null)}
                aria-label="Fermer les détails"
              >
                <X />
              </button>
            </div>
            <div className="py-3">
              <p className="text-sm text-gray-500 font-light uppercase">Rôle</p>
              <p className="font-semibold">{roleLabels[selectedUser.role]}</p>
            </div>
            <div className="py-3">
              <p className="text-sm text-gray-500 font-light uppercase">
                Statut du compte
              </p>
              <p className="font-semibold">
                {selectedUser.isActive ? "Actif" : "Inactif"}
              </p>
            </div>
            <div className="py-3">
              <p className="text-sm text-gray-500 font-light uppercase">
                Téléphone
              </p>
              <p className="font-semibold">{selectedUser.phone}</p>
            </div>
            <div className="py-3">
              <p className="text-sm text-gray-500 font-light uppercase">
                Inscription
              </p>
              <p className="font-semibold">
                {formatDate(selectedUser.createdAt)}
              </p>
            </div>
            <div className="py-3">
              <p className="text-sm text-gray-500 font-light uppercase">
                Identifiant
              </p>
              <p className="break-all font-mono text-sm">{selectedUser.id}</p>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default AllUsers;
