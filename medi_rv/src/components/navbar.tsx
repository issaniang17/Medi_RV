import { ChevronDown, Menu, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { navbar } from "../constante";
import { useAuth } from "../context/useAuth";
import type { AuthenticatedUser } from "../types/auth";

function accountHome(user: AuthenticatedUser): string {
  if (user.role === "patient") return "/auth/me/accueil";
  if (user.role === "doctor") return "/doctor/dashboard/view";
  return "/admin/dashboard";
}

function AccountMenu({ user }: { user: AuthenticatedUser }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const menuId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const profileRef = useRef<HTMLAnchorElement>(null);
  const logoutRef = useRef<HTMLButtonElement>(null);

  const firstNameInitial = user.firstName.trim().split(/\s+/)[0]?.[0] ?? "";
  const lastNameInitial = user.lastName.trim().split(/\s+/)[0]?.[0] ?? "";
  const initials = `${firstNameInitial}${lastNameInitial}`.toLocaleUpperCase("fr-FR") || "U";
  const fullName = [user.firstName.trim(), user.lastName.trim()]
    .filter(Boolean)
    .join(" ");

  useEffect(() => {
    if (!isOpen) return;

    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const closeOnEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const items = [profileRef.current, logoutRef.current].filter(
      (item): item is HTMLAnchorElement | HTMLButtonElement => item !== null,
    );
    const currentIndex = items.indexOf(document.activeElement as HTMLAnchorElement | HTMLButtonElement);

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      const nextIndex = (currentIndex + direction + items.length) % items.length;
      items[nextIndex]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      items[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      items.at(-1)?.focus();
    }
  };

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setIsOpen(true);
      requestAnimationFrame(() => {
        (event.key === "ArrowDown" ? profileRef.current : logoutRef.current)?.focus();
      });
    }
  };

  const handleLogout = () => {
    setIsOpen(false);
    logout();
    navigate("/", { replace: true });
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        ref={triggerRef}
        type="button"
        aria-label={fullName ? `Menu du compte de ${fullName}` : "Menu du compte"}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-controls={menuId}
        onClick={() => setIsOpen((open) => !open)}
        onKeyDown={handleTriggerKeyDown}
        className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 p-1.5 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3BAA9E] md:border-gray-200 md:bg-white md:text-[#16383E] md:hover:bg-gray-50"
      >
        <span className="flex size-9 items-center justify-center rounded-full bg-[#3BAA9E] text-sm font-bold text-white" aria-hidden="true">
          {initials}
        </span>
        <span className="hidden text-sm font-semibold sm:inline">Mon compte</span>
        <ChevronDown size={16} aria-hidden="true" className={`transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>
      {isOpen && (
        <div
          id={menuId}
          role="menu"
          aria-label="Menu du compte"
          onKeyDown={handleMenuKeyDown}
          className="absolute left-0 md:right-0 top-full z-110 mt-2 min-w-44 overflow-hidden rounded-xl border border-gray-100 bg-white p-1.5 text-sm text-gray-800 shadow-lg"
        >
          <NavLink
            ref={profileRef}
            role="menuitem"
            to={accountHome(user)}
            onClick={() => setIsOpen(false)}
            className="block rounded-lg px-3 py-2.5 hover:bg-[#E0F2F4] focus:bg-[#E0F2F4] focus:outline-none"
          >
            Mon profil
          </NavLink>
          <button
            ref={logoutRef}
            role="menuitem"
            type="button"
            onClick={handleLogout}
            className="block w-full rounded-lg px-3 py-2.5 text-left text-red-700 hover:bg-red-50 focus:bg-red-50 focus:outline-none"
          >
            Déconnexion
          </button>
        </div>
      )}
    </div>
  );
}

const Navbar = () => {
  const { user, isLoading } = useAuth();
  const [changeBgColor, setChangeBgColor] = useState(false);
  const [mobileView, setMobileView] = useState(false);
  const handleClick = () => {
    setMobileView(!mobileView);
  };
  useEffect(() => {
    const positionY = () => {
      if (window.scrollY > 50) {
        setChangeBgColor(true);
      } else {
        setChangeBgColor(false);
      }
    };
    window.addEventListener("scroll", positionY);
    return () => {
      window.removeEventListener("scroll", positionY);
    };
  }, []);
  return (
    <nav
      className={`md:px-3 md:py-4   flex flex-col justify-between items-center fixed z-100 top-0 left-0 w-full transition-colors duration-200 ease-in ${changeBgColor ? "md:bg-white md:text-gray-500 bg-gray-200" : "bg-linear-to-r from-[#0B6370] to-[#0D343C]"}`}
    >
      <div className=" justify-between items-center hidden md:flex w-full">
        {navbar.map((item, index) => {
          if (item.nom === "Connexion" || item.nom === "Inscription") {
            if (isLoading) return null;
            if (user) {
              return item.nom === "Connexion" ? (
                <AccountMenu key="desktop-account-menu" user={user} />
              ) : null;
            }
            if (item.nom === "Inscription") {
              return (
                <NavLink
                  to={item.url}
                  key={index}
                  className={`p-2 inline-flex items-center justify-center rounded-lg ${changeBgColor ? "bg-[#0B6B78] text-white" : "bg-white text-[#0B6B78]"}`}
                >
                  {item.nom}
                </NavLink>
              );
            }
          }

          return item.url.includes("#") ? (
            <a href={item.url} key={index} className="hover:text-gray-600 duration-200 ease-in">{item.nom}</a>
          ) : (
            <NavLink
              to={item.url}
              key={index}
              className="flex gap-2 items-center"
            >
              {item.icon && (
                <item.icon className="shadow-lg bg-[#0B6B78] p-1 rounded-lg text-white" />
              )}
              {item.nom === "MediRV" ? (
                <p
                  className={`font-bold text-xl md:text-2xl ${changeBgColor && "text-black"}`}
                >
                  {item.nom}
                </p>
              ) : (
                <p className="font-semibold text-lg">{item.nom}</p>
              )}
            </NavLink>
          );
        })}
      </div>
      <div className="flex justify-between md:hidden w-full px-3 py-4">
        {navbar.slice(0, 1).map((item, index) => (
          <NavLink to={item.url} key={index} className={"flex gap-2"}>
            {item.icon && (
              <item.icon className="shadow-lg bg-[#0B6B78] p-1 rounded-lg text-white" />
            )}
            <p
              className={`font-bold text-xl md:text-2xl ${changeBgColor && "text-black"}`}
            >
              {item.nom}
            </p>
          </NavLink>
        ))}
        <div className={`${changeBgColor ? "text-black" : "text-white"}`}>
          {mobileView ? (
            <X onClick={handleClick} />
          ) : (
            <Menu onClick={handleClick} />
          )}
        </div>
      </div>
      {mobileView && (
        <div className="flex flex-col md:hidden gap-2 px-8 py-5 bg-white text-black w-full ">
          {navbar.slice(1).map((item, index) => {
            if (item.nom === "Connexion" || item.nom === "Inscription") {
              if (isLoading) return null;
              if (user) {
                return item.nom === "Connexion" ? (
                  <AccountMenu key="mobile-account-menu" user={user} />
                ) : null;
              }
            }

            return item.nom !== "Connexion" && item.nom !== "Inscription" ? (
              <a
                onClick={handleClick}
                href={item.url}
                key={index}
                className="hover:bg-gray-200 p-2 rounded-lg duration-200 ease-in transition-colors"
              >
                {item.nom}
              </a>
            ) : (
              <NavLink
                onClick={handleClick}
                to={item.url}
                key={index}
                className={`inline-flex justify-center items-center border w-full p-2 rounded-lg duration-200 transition-colors ease-in-out ${item.nom === "Connexion" && " border-[#0B6B78] text-[#0B6B78] hover:bg-[#63d8e8]"} ${item.nom === "Inscription" && "bg-[#0B6B78] hover:bg-[#04424b] text-white"}`}
              >
                {item.nom}
              </NavLink>
            );
          })}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
