import { api } from "./api";
import type { DoctorService } from "../types/doctor";

export const serviceService = {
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
