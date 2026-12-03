import { api } from "./api";
import type {
  Appointment,
  AppointmentDetails,
  AppointmentSlots,
  CreateAppointmentPayload,
  DoctorAppointment,
  PatientAppointment,
} from "../types/appointment";

export const appointmentService = {
  async getAvailableSlots(
    doctorId: string,
    params: { serviceId: string; from: string; to: string },
  ): Promise<AppointmentSlots> {
    const response = await api.get<AppointmentSlots>(
      `/doctors/${encodeURIComponent(doctorId)}/appointment-slots`,
      { params },
    );
    return response.data;
  },

  async create(payload: CreateAppointmentPayload): Promise<Appointment> {
    const response = await api.post<Appointment>("/appointments", payload);
    return response.data;
  },

  async getMine(): Promise<PatientAppointment[]> {
    const response = await api.get<PatientAppointment[]>("/appointments/me");
    return response.data;
  },

  async getForDoctor(): Promise<DoctorAppointment[]> {
    const response = await api.get<DoctorAppointment[]>("/doctors/me/appointments");
    return response.data;
  },

  async getOne(appointmentId: string): Promise<AppointmentDetails> {
    const response = await api.get<AppointmentDetails>(
      `/appointments/${encodeURIComponent(appointmentId)}`,
    );
    return response.data;
  },

  async accept(appointmentId: string): Promise<Appointment> {
    const response = await api.patch<Appointment>(
      `/appointments/${encodeURIComponent(appointmentId)}/accept`,
    );
    return response.data;
  },

  async reject(appointmentId: string): Promise<Appointment> {
    const response = await api.patch<Appointment>(
      `/appointments/${encodeURIComponent(appointmentId)}/reject`,
      {},
    );
    return response.data;
  },

  async complete(appointmentId: string): Promise<Appointment> {
    const response = await api.patch<Appointment>(
      `/appointments/${encodeURIComponent(appointmentId)}/complete`,
    );
    return response.data;
  },

  async cancel(appointmentId: string): Promise<Appointment> {
    const response = await api.patch<Appointment>(
      `/appointments/${encodeURIComponent(appointmentId)}/cancel`,
    );
    return response.data;
  },
};
