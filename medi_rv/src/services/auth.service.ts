import { api, AUTH_TOKEN_STORAGE_KEY } from "./api";
import type {
  LoginPayload,
  LoginResponse,
  DoctorApplicationPayload,
  PublicUserProfile,
  RegisterPatientPayload,
  UserProfile,
} from "../types/auth";

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export const authService = {
  async register(payload: RegisterPatientPayload): Promise<PublicUserProfile> {
    const requestBody: RegisterPatientPayload = {
      firstName: payload.firstName,
      lastName: payload.lastName,
      email: normalizeEmail(payload.email),
      password: payload.password,
      phone: payload.phone,
      ...(payload.gender === undefined ? {} : { gender: payload.gender }),
    };
    const response = await api.post<PublicUserProfile>(
      "/auth/register",
      requestBody,
    );
    return response.data;
  },

  async submitDoctorApplication(
    payload: DoctorApplicationPayload,
  ): Promise<void> {
    const requestBody: DoctorApplicationPayload = {
      firstName: payload.firstName,
      lastName: payload.lastName,
      email: normalizeEmail(payload.email),
      password: payload.password,
      phone: payload.phone,
      ...(payload.gender === undefined ? {} : { gender: payload.gender }),
      specialty: payload.specialty,
      professionalNumber: payload.professionalNumber,
      address: payload.address,
      city: payload.city,
      establishmentName: payload.establishmentName,
    };
    await api.post("/doctors/applications", requestBody);
  },

  async login(payload: LoginPayload): Promise<LoginResponse> {
    const requestBody: LoginPayload = {
      email: normalizeEmail(payload.email),
      password: payload.password,
    };
    const response = await api.post<LoginResponse>(
      "/auth/login",
      requestBody,
    );
    return response.data;
  },

  async me(): Promise<UserProfile> {
    const response = await api.get<UserProfile>("/auth/me");
    return response.data;
  },

  async changePassword(payload: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }): Promise<void> {
    await api.patch('/auth/change-password', payload);
  },

  async requestPasswordReset(email: string): Promise<{ message: string }> {
    const response = await api.post<{ message: string }>('/auth/forgot-password', {
      email: normalizeEmail(email),
    });
    return response.data;
  },

  async resetPassword(payload: {
    token: string;
    newPassword: string;
    confirmPassword: string;
  }): Promise<void> {
    await api.post('/auth/reset-password', payload);
  },

  logout(): void {
    if (typeof window !== 'undefined') {
      window.sessionStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    }
  },
};
