import { createContext } from "react";
import type { ApiError } from "../services/api";
import type {
  AuthenticatedUser,
  LoginPayload,
  PublicUserProfile,
  RegisterPatientPayload,
} from "../types/auth";

export interface AuthContextValue {
  user: AuthenticatedUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  initializationError: ApiError | null;
  login: (payload: LoginPayload) => Promise<PublicUserProfile>;
  register: (payload: RegisterPatientPayload) => Promise<PublicUserProfile>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(
  undefined,
);
