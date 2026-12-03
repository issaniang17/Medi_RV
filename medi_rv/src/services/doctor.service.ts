import { api } from "./api";
import type { DoctorProfile } from "../types/doctor";

export const doctorService = {
  async getMyProfile(): Promise<DoctorProfile> {
    const response = await api.get<DoctorProfile>("/doctors/me");
    return response.data;
  },
};
