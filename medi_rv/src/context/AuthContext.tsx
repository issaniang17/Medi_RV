import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";
import { AuthContext, type AuthContextValue } from "./auth-context";
import {
  ApiError,
  AUTH_SESSION_INVALIDATED_EVENT,
  AUTH_TOKEN_STORAGE_KEY,
  toApiError,
} from "../services/api";
import { authService } from "../services/auth.service";
import type {
  AuthenticatedUser,
  LoginPayload,
  RegisterPatientPayload,
  UserProfile,
  UserRole,
  DoctorStatus,
} from "../types/auth";

function isUserRole(value: unknown): value is UserRole {
  return value === "patient" || value === "doctor" || value === "admin";
}

function isDoctorStatus(value: unknown): value is DoctorStatus {
  return (
    value === null ||
    value === "pending" ||
    value === "approved" ||
    value === "rejected"
  );
}

function isUserProfile(value: unknown): value is UserProfile {
  if (!value || typeof value !== "object") return false;
  const profile = value as Record<string, unknown>;

  return (
    typeof profile.id === "string" &&
    typeof profile.email === "string" &&
    typeof profile.firstName === "string" &&
    typeof profile.lastName === "string" &&
    typeof profile.phone === "string" &&
    isUserRole(profile.role) &&
    isDoctorStatus(profile.doctorStatus) &&
    (typeof profile.rejectionReason === "string" ||
      profile.rejectionReason === null)
  );
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [isLoading, setIsLoading] = useState(
    () =>
      typeof window !== "undefined" &&
      Boolean(window.sessionStorage.getItem(AUTH_TOKEN_STORAGE_KEY)),
  );
  const [initializationError, setInitializationError] =
    useState<ApiError | null>(null);
  const restorationStarted = useRef(false);
  const operationId = useRef(0);

  useEffect(() => {
    const invalidateSession = () => {
      operationId.current += 1;
      authService.logout();
      setUser(null);
      setInitializationError(null);
      setIsLoading(false);
    };

    window.addEventListener(
      AUTH_SESSION_INVALIDATED_EVENT,
      invalidateSession,
    );

    if (!restorationStarted.current) {
      restorationStarted.current = true;
      const token = window.sessionStorage.getItem(AUTH_TOKEN_STORAGE_KEY);

      if (token) {
        const currentOperation = ++operationId.current;
        void authService
          .me()
          .then((profile) => {
            if (currentOperation !== operationId.current) return;
            if (!isUserProfile(profile)) {
              authService.logout();
              setUser(null);
              setInitializationError(
                new ApiError("Le profil reçu du serveur est invalide.", null),
              );
              return;
            }
            setUser(profile);
            setInitializationError(null);
          })
          .catch((error: unknown) => {
            if (currentOperation !== operationId.current) return;
            const apiError = toApiError(error);
            if (apiError.status === 401) {
              authService.logout();
            }
            setUser(null);
            setInitializationError(
              apiError.status === 401 ? null : apiError,
            );
          })
          .finally(() => {
            if (currentOperation === operationId.current) {
              setIsLoading(false);
            }
          });
      }
    }

    return () => {
      window.removeEventListener(
        AUTH_SESSION_INVALIDATED_EVENT,
        invalidateSession,
      );
    };
  }, []);

  const login = useCallback(async (payload: LoginPayload) => {
    const currentOperation = ++operationId.current;
    const response = await authService.login(payload);
    if (currentOperation !== operationId.current) return response.user;

    window.sessionStorage.setItem(
      AUTH_TOKEN_STORAGE_KEY,
      response.accessToken,
    );
    setUser(response.user);
    setInitializationError(null);
    setIsLoading(false);
    return response.user;
  }, []);

  const register = useCallback(
    (payload: RegisterPatientPayload) => authService.register(payload),
    [],
  );

  const logout = useCallback(() => {
    operationId.current += 1;
    authService.logout();
    setUser(null);
    setInitializationError(null);
    setIsLoading(false);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isLoading,
      initializationError,
      login,
      register,
      logout,
    }),
    [user, isLoading, initializationError, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
