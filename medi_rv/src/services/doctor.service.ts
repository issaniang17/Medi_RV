import { api } from "./api";
import type {
  DoctorProfile,
  PublicDoctor,
  PublicDoctorList,
  PublicDoctorListParams,
} from "../types/doctor";

export const doctorService = {
  async getPublicDoctors(
    params: PublicDoctorListParams,
  ): Promise<PublicDoctorList> {
    const response = await api.get<PublicDoctorList>("/doctors", { params });
    return response.data;
  },

  async getPublicDoctor(doctorId: string): Promise<PublicDoctor> {
    const response = await api.get<PublicDoctor>(
      `/doctors/${encodeURIComponent(doctorId)}`,
    );
    return response.data;
  },

  async getMyProfile(): Promise<DoctorProfile> {
    const response = await api.get<DoctorProfile>("/doctors/me");
    return response.data;
  },
};
