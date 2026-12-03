import { Heart, Menu, X } from "lucide-react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useEffect, useState } from "react";
import { doctorNav } from "../../constante";
import InitialName from "../../components/initialName";
import type { DoctorProfile } from "../../types/doctor";
import { ApiError, toApiError } from "../../services/api";
import { doctorService } from "../../services/doctor.service";
import { useAuth } from "../../context/useAuth";
import LogoutButton from "../../components/auth/LogoutButton";

type DoctorProfileState =
  | { status: "loaded"; requestKey: string; profile: DoctorProfile }
  | { status: "error"; requestKey: string; error: ApiError };

function getProfileErrorMessage(error: ApiError): string {
  if (error.status === 401) {
    return "Votre session a expiré. Veuillez vous reconnecter.";
  }
  if (error.status === 403) {
    return "Votre compte ne permet plus l’accès à l’espace professionnel.";
  }
  if (error.status === 404) {
    return "Votre profil professionnel est introuvable. Contactez l’assistance.";
  }
  return "Impossible de charger votre profil professionnel.";
}

const DoctorDashboard = () => {
  const [viewSidebar, setViewSidebar] = useState(false);
  const { user, isLoading } = useAuth();
  const [profileState, setProfileState] =
    useState<DoctorProfileState | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const userId = user?.id;
  const userRole = user?.role;
  const doctorStatus = user?.doctorStatus;
  const requestKey = `${userId ?? ""}:${userRole ?? ""}:${doctorStatus ?? ""}:${retryCount}`;

  useEffect(() => {
    if (
      isLoading ||
      !userId ||
      userRole !== "doctor" ||
      doctorStatus !== "approved"
    ) {
      return;
    }

    let isCurrentRequest = true;

    void doctorService
      .getMyProfile()
      .then((profile) => {
        if (isCurrentRequest) {
          setProfileState({ status: "loaded", requestKey, profile });
        }
      })
      .catch((error: unknown) => {
        if (isCurrentRequest) {
          setProfileState({
            status: "error",
            requestKey,
            error: toApiError(error),
          });
        }
      });

    return () => {
      isCurrentRequest = false;
    };
  }, [doctorStatus, isLoading, requestKey, userId, userRole]);

  const handleSidebarView = () => {
    setViewSidebar(!viewSidebar);
    if (!viewSidebar) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
  };

  if (isLoading) {
    return (
      <main
        className="flex min-h-screen items-center justify-center bg-[#F4F7F9] p-6 text-[#0D2E35]"
        role="status"
        aria-live="polite"
      >
        Vérification de votre session…
      </main>
    );
  }

  if (!user || user.role !== "doctor" || user.doctorStatus !== "approved") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F4F7F9] p-6 text-[#0D2E35]">
        <p>Votre compte ne permet pas l’accès à l’espace médecin.</p>
      </main>
    );
  }

  if (
    profileState?.status === "error" &&
    profileState.requestKey === requestKey
  ) {
    const canRetry =
      profileState.error.status === null ||
      profileState.error.status >= 500;

    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#F4F7F9] p-6 text-center text-[#0D2E35]">
        <p role="alert">{getProfileErrorMessage(profileState.error)}</p>
        {canRetry && (
          <button
            className="rounded-lg bg-[#0B6B78] px-4 py-2 text-white"
            onClick={() => setRetryCount((count) => count + 1)}
            type="button"
          >
            Réessayer
          </button>
        )}
        {profileState.error.status === 401 ? (
          <Link className="text-[#0B6B78] underline" to="/auth/login">
            Se reconnecter
          </Link>
        ) : (
          <Link className="text-[#0B6B78] underline" to="/">
            Retour à l’accueil
          </Link>
        )}
      </main>
    );
  }

  if (
    profileState?.status !== "loaded" ||
    profileState.requestKey !== requestKey
  ) {
    return (
      <main
        className="flex min-h-screen items-center justify-center bg-[#F4F7F9] p-6 text-[#0D2E35]"
        role="status"
        aria-live="polite"
      >
        Chargement de votre profil professionnel…
      </main>
    );
  }

  const profil = profileState.profile;

  return (
    <div className="bg-[#F4F7F9]">
      <div className="fixed  top-0 left-0 w-full bg-white z-100 flex justify-between items-center py-4 px-6 text-black">
        <div
          className="flex justify-center items-center rounded-2xl p-2 bg-[#E0F2F4] text-[#0B6B78] cursor-pointer"
          onClick={handleSidebarView}
        >
          <Menu />
        </div>

        <div className="flex gap-1 space-x-3 items-center">
          <InitialName
            bgAndTextStyle="text-white bg-[#0B6B78]"
            firstName={user.firstName}
            lastName={user.lastName}
          />
          <div className="flex flex-col justify-center">
            <p className="font-semibold capitalize">Dr {user.firstName} {user.lastName}</p>
            <p className="text-sm text-gray-500">{profil.specialty}</p>
          </div>
        </div>
      </div>
      <div className="mt-20 bg-[#F4F7F9] py-10 md:px-8">
        <Outlet />
      </div>
      <div
        className={`${viewSidebar ? "fixed z-200 top-0 left-0 w-full h-screen translate-x-0" : " -translate-x-full hidden"}  transition-all duration-300 ease-in flex`}
      >
        <div className="w-60 bg-[#0D2E35] flex flex-col items-center gap-5 divide-y divide-[#3baa9fa0] justify-between py-5 text-white leading-relaxed">
          <div className="flex w-full justify-between px-2 py-3">
            <div className="flex items-center gap-1">
              <div className="bg-[#3BAA9E] rounded-2xl p-2 items-center flex justify-center">
                <Heart />
              </div>
              <div>
                <p className="font-bold">MediRV</p>
                <p className="uppercase text-[10px] font-light">
                  espace médecin
                </p>
              </div>
            </div>
            <div
              className="text-gray-300 p-2 rounded-2xl hover:bg-[#07404d]"
              onClick={handleSidebarView}
            >
              <X />
            </div>
          </div>
          <div className="w-full  flex flex-col gap-5 h-full pt-4 px-2">
            {doctorNav.map((item, index) => (
              <NavLink
                onClick={handleSidebarView}
                to={item.url}
                key={index}
                className={({ isActive }) =>
                  `${isActive ? "bg-[#3BAA9E]" : "hover:bg-[#07404d]"} flex items-center gap-2 duration-150 ease-in transition-colors  p-2 rounded-lg`
                }
              >
                {" "}
                {<item.icon />}
                {item.name}
              </NavLink>
            ))}
          </div>
          <div className="flex items-center  justify-between w-full px-4">
            <div className="flex gap-2 items-center">
              <InitialName
                bgAndTextStyle="text-white bg-[#0B6B78]"
                firstName={user.firstName}
                lastName={user.lastName}
              />
              <div>
                <p className="capitalize font-semibold text-sm">
                 Dr {user.firstName} {user.lastName}
                </p>
                <p className="font-light text-sm ">{profil.specialty} {profil.city}</p>
              </div>
            </div>
            <LogoutButton />
          </div>
        </div>
        <div
          className="backdrop-blur-xs flex-1"
          onClick={handleSidebarView}
        ></div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
