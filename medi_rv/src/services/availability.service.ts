import { api } from "./api";
import type {
  DoctorAvailability,
  DoctorAvailabilityPayload,
  DoctorUnavailability,
  DoctorUnavailabilityPayload,
} from "../types/availability";

export const availabilityService = {
  async listMine(): Promise<DoctorAvailability[]> {
    const response = await api.get<DoctorAvailability[]>("/doctors/me/availabilities");
    return response.data;
  },

  async create(payload: DoctorAvailabilityPayload): Promise<DoctorAvailability> {
    const response = await api.post<DoctorAvailability>("/doctors/me/availabilities", payload);
    return response.data;
  },

  async update(id: string, payload: DoctorAvailabilityPayload): Promise<DoctorAvailability> {
    const response = await api.patch<DoctorAvailability>(
      `/doctors/me/availabilities/${encodeURIComponent(id)}`,
      payload,
    );
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/doctors/me/availabilities/${encodeURIComponent(id)}`);
  },

  async listMyUnavailabilities(): Promise<DoctorUnavailability[]> {
    const response = await api.get<DoctorUnavailability[]>("/doctors/me/unavailabilities");
    return response.data;
  },

  async createUnavailability(payload: DoctorUnavailabilityPayload): Promise<DoctorUnavailability> {
    const response = await api.post<DoctorUnavailability>("/doctors/me/unavailabilities", payload);
    return response.data;
  },

  async updateUnavailability(
    id: string,
    payload: DoctorUnavailabilityPayload,
  ): Promise<DoctorUnavailability> {
    const response = await api.patch<DoctorUnavailability>(
      `/doctors/me/unavailabilities/${encodeURIComponent(id)}`,
      payload,
    );
    return response.data;
  },

  async deleteUnavailability(id: string): Promise<void> {
    await api.delete(`/doctors/me/unavailabilities/${encodeURIComponent(id)}`);
  },
};
