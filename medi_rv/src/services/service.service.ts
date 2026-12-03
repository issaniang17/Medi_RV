import { api } from "./api";
import type { DoctorService } from "../types/doctor";

export const serviceService = {
  async getMine(): Promise<DoctorService[]> {
    const response = await api.get<DoctorService[]>("/doctors/me/services");
    return response.data;
  },

  async create(payload: Omit<DoctorService, "id" | "doctorId">): Promise<DoctorService> {
    const response = await api.post<DoctorService>("/doctors/me/services", payload);
    return response.data;
  },

  async update(
    serviceId: string,
    payload: Omit<DoctorService, "id" | "doctorId">,
  ): Promise<DoctorService> {
    const response = await api.patch<DoctorService>(
      `/doctors/me/services/${encodeURIComponent(serviceId)}`,
      payload,
    );
    return response.data;
  },

  async delete(serviceId: string): Promise<void> {
    await api.delete(`/doctors/me/services/${encodeURIComponent(serviceId)}`);
  },

  async getPublicForDoctor(doctorId: string): Promise<DoctorService[]> {
    const response = await api.get<DoctorService[]>(
      `/doctors/${encodeURIComponent(doctorId)}/services`,
    );
    return response.data;
  },

  async getPublicService(serviceId: string): Promise<DoctorService> {
    const response = await api.get<DoctorService>(
      `/services/${encodeURIComponent(serviceId)}`,
    );
    return response.data;
  },
};
