import { User } from "lucide-react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";

const Profil = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="p-6 text-center" role="status" aria-live="polite">
        Chargement du profil…
      </div>
    );
  }
  if (!user) return <Navigate to="/auth/login" replace />;
  if (user.role !== "patient") return <Navigate to="/" replace />;

  return (
    <div className="grid py-6 px-8 gap-5">
      <div className="rounded-2xl shadow-sm/40 px-4 py-6 flex gap-3 flex-col justify-center text-gray-600 md:w-1/2">
        <div className="flex justify-between">
          <div className="flex gap-2 text-gray-500">
            <div className="flex flex-col gap-2">
              <p className="capitalize text-black font-semibold">
                {user.firstName} {user.lastName}
              </p>
            </div>
          </div>
          <div className="shadow-sm p-2 rounded-full size-8 flex justify-center items-center text-[#0B6B78]">
            <User />
          </div>
        </div>
        <div className="flex sm:justify-evenly flex-col gap-4 sm:flex-row  ">
          <div>
            <p>Tel mobile</p>
            <p className="text-[#0B6B78]">{user.phone}</p>
          </div>
          <div>
            <p>Email</p>
            <p className="text-[#0B6B78]">{user.email}</p>
          </div>
        </div>
      </div>
      <div></div>
    </div>
  );
};

export default Profil;
