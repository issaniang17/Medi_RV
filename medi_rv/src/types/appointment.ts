export type AppointmentStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "cancelled"
  | "completed";

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  serviceId: string;
  date: string;
  startTime: string;
  endTime: string;
  priceAtBooking: number;
  reason: string;
  status: AppointmentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AppointmentSlot {
  date: string;
  startTime: string;
  endTime: string;
}

export interface AppointmentSlots {
  doctorId: string;
  serviceId: string;
  duration: number;
  price: number;
  weeklyAvailabilities: Array<{
    day: string;
    startTime: string;
    endTime: string;
  }>;
  unavailabilities: Array<{
    date: string;
    isFullDay: boolean;
    startTime: string | null;
    endTime: string | null;
  }>;
  slots: AppointmentSlot[];
}

export interface CreateAppointmentPayload {
  serviceId: string;
  date: string;
  startTime: string;
  reason: string;
}

export interface PatientAppointment extends Appointment {
  doctor: PublicDoctor | null;
  service: DoctorService | null;
}
import type { DoctorService, PublicDoctor } from "./doctor";

