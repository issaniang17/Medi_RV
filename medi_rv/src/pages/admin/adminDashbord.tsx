import { Heart, Menu, X } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { useState } from "react";
import InitialName from "../../components/initialName";
import { adminNav } from "../../constante";
import LogoutButton from "../../components/auth/LogoutButton";
import { useAuth } from "../../context/useAuth";
import { useBodyScrollLock } from "../../hooks/useBodyScrollLock";

const AdminDashboard = () => {
  const [viewSidebar, setViewSidebar] = useState(false);
  useBodyScrollLock(viewSidebar);
  const { user, isLoading } = useAuth();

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

  if (!user || user.role !== "admin") {
    return null;
  }

  const handleSidebarView = () => {
    setViewSidebar(!viewSidebar);
  };
  return (
    <div className="bg-[#F4F7F9]">
      <div className="fixed  top-0 left-0 w-full bg-white z-100 flex justify-between items-center py-4 px-6 text-black">
        <div
          className="flex justify-center items-center rounded-2xl p-2 bg-[#E0F2F4] text-[#0B6B78] cursor-pointer"
          onClick={handleSidebarView}
        >
          <Menu />
        </div>
        <div>

        <InitialName
          bgAndTextStyle="text-white bg-[#0B6B78]"
          firstName={user.firstName}
          lastName={user.lastName}
        />
        </div>
      </div>
      <div className="mt-20">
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
                 administrateur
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
            {adminNav.map((item, index) => (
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
                  {user.firstName} {user.lastName}
                </p>
                <p className="font-light text-sm ">{user.email}</p>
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

export default AdminDashboard;
