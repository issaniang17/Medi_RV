import { useEffect, useState } from "react";
import {
  Calendar,
  ShieldCheck,
  Stethoscope,
  UserCheck,
  UserX,
  Users2,
} from "lucide-react";
import CardRv from "../../components/patients/cardRvStats";
import WelcomeCard from "../../components/patients/welcomeCard";
import { useAuth } from "../../context/useAuth";
import { adminService } from "../../services/admin.service";
import { toApiError, type ApiError } from "../../services/api";
import type {
  AdminAppointmentStatus,
  AdminDashboardStats,
} from "../../types/admin";
import ActionRapide from "./actionRapide";

type StatsLoadState =
  | { requestKey: string; status: "loaded"; stats: AdminDashboardStats }
  | { requestKey: string; status: "error"; error: ApiError };

const appointmentStatusLabels: Record<AdminAppointmentStatus, string> = {
  pending: "En attente",
  accepted: "Acceptés",
  rejected: "Rejetés",
  cancelled: "Annulés",
  completed: "Terminés",
};

const appointmentStatuses: AdminAppointmentStatus[] = [
  "pending",
  "accepted",
  "rejected",
  "cancelled",
  "completed",
];

function getErrorMessage(error: ApiError): string {
  if (error.status === 401) {
    return "Votre session a expiré. Veuillez vous reconnecter.";
  }
  if (error.status === 403) {
    return "L’accès aux statistiques est réservé aux administrateurs.";
  }
  if (error.status === null) {
    return "Impossible de joindre le serveur. Vérifiez votre connexion puis réessayez.";
  }
  if (error.status >= 500) {
    return "Le serveur n’a pas pu calculer les statistiques. Réessayez plus tard.";
  }
  return error.message || "Impossible de charger les statistiques.";
}

const AdminHome = () => {
  const { user, isLoading: isAuthLoading } = useAuth();
  const [retryCount, setRetryCount] = useState(0);
  const [loadState, setLoadState] = useState<StatsLoadState | null>(null);
  const requestKey = `${user?.id ?? ""}:${retryCount}`;
  const currentLoadState =
    loadState?.requestKey === requestKey ? loadState : null;
  const isLoading = currentLoadState === null;
  const error =
    currentLoadState?.status === "error" ? currentLoadState.error : null;
  const stats =
    currentLoadState?.status === "loaded" ? currentLoadState.stats : null;

  useEffect(() => {
    if (isAuthLoading || user?.role !== "admin" || !user.id) {
      return;
    }

    let isCurrentRequest = true;
    void adminService
      .getDashboardStats()
      .then((result) => {
        if (isCurrentRequest) {
          setLoadState({ requestKey, status: "loaded", stats: result });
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
  }, [isAuthLoading, requestKey, user?.id, user?.role]);

  if (isAuthLoading) {
    return (
      <main className="p-6 text-[#0D2E35]" role="status" aria-live="polite">
        Vérification de votre session…
      </main>
    );
  }

  if (!user || user.role !== "admin") {
    return null;
  }

  const metrics = stats
    ? [
        {
          icon: Users2,
          styleIcon: "bg-[#E0F2F4] text-[#0B6B78]",
          title: "Patients inscrits",
          value: stats.totalPatients ?? 0,
        },
        {
          icon: Stethoscope,
          styleIcon: "bg-[#F5F3FF] text-[#7008E7]",
          title: "Médecins référencés",
          value: stats.totalDoctors ?? 0,
        },
        {
          icon: ShieldCheck,
          styleIcon: "bg-[#FFFBEB] text-[#BB4D00]",
          title: "Médecins en attente",
          value: stats.pendingDoctors ?? 0,
        },
        {
          icon: UserCheck,
          styleIcon: "bg-[#ECFDF5] text-[#007A55]",
          title: "Médecins approuvés",
          value: stats.approvedDoctors ?? 0,
        },
        {
          icon: Users2,
          styleIcon: "bg-[#ECFDF5] text-[#007A55]",
          title: "Comptes actifs",
          value: stats.activeAccounts ?? 0,
        },
        {
          icon: UserX,
          styleIcon: "bg-[#FCF4F4] text-[#C8322A]",
          title: "Comptes inactifs",
          value: stats.inactiveAccounts ?? 0,
        },
        {
          icon: Calendar,
          styleIcon: "bg-[#E0F2F4] text-[#0B6B78]",
          title: "Rendez-vous au total",
          value: stats.totalAppointments ?? 0,
        },
      ]
    : [];

  return (
    <div className="flex flex-col gap-5">
      <div className="w-[95%] mx-auto text-white">
        <WelcomeCard
          bgColor="bg-linear-to-br from-[#0D2E35] to-[#143F44] leading-relaxed"
          name={user.firstName}
          url="/admin/doctors/"
          urlIcon={ShieldCheck}
          urlName="Examiner les demandes"
          linkStyleAdmin="bg-[#E0F2F4] text-[#0B6B78]"
        />
      </div>

      {isLoading ? (
        <div
          className="mx-4 rounded-2xl bg-white p-6 text-gray-600"
          role="status"
          aria-live="polite"
        >
          Chargement des statistiques…
        </div>
      ) : error ? (
        <div
          className="mx-4 flex flex-col items-center gap-3 rounded-2xl bg-white p-6 text-center text-red-700"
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
        </div>
      ) : (
        <>
          <div className="grid gap-4 px-4 py-6 sm:grid-cols-2 xl:grid-cols-3 md:py-8">
            {metrics.map((metric) => (
              <CardRv
                key={metric.title}
                icon={metric.icon}
                stats={metric.value}
                styleIcon={metric.styleIcon}
                title={metric.title}
                cardStyle="flex-col-reverse items-start leading-relaxed bg-white"
                positionParagraphe="flex-col-reverse flex w-full my-4"
              />
            ))}
          </div>

          <section className="mx-4 rounded-2xl bg-white px-5 py-6 shadow-sm/30">
            <h2 className="mb-4 text-xl font-bold">Rendez-vous par statut</h2>
            <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {appointmentStatuses.map((status) => (
                <div
                  key={status}
                  className="rounded-xl border border-[#E0F2F4] p-4"
                >
                  <dt className="text-sm text-gray-500">
                    {appointmentStatusLabels[status]}
                  </dt>
                  <dd className="mt-1 text-2xl font-bold text-[#0D2E35]">
                    {stats?.appointmentsByStatus?.[status] ?? 0}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </>
      )}

      <ActionRapide />
    </div>
  );
};

export default AdminHome;
