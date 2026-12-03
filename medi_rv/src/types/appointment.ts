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

export interface AppointmentServiceSummary {
  id: string;
  name: string;
  duration: number;
  price: number;
}

export interface AppointmentPatientSummary {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
}

export interface AppointmentDoctorSummary {
  id: string;
  firstName: string;
  lastName: string;
  specialty: string;
  city: string;
  address: string;
}

export interface DoctorAppointment extends Appointment {
  patient: AppointmentPatientSummary | null;
  service: AppointmentServiceSummary | null;
}

export interface PatientAppointment extends Appointment {
  doctor: AppointmentDoctorSummary | null;
  service: AppointmentServiceSummary | null;
}

export interface AppointmentDetails extends Appointment {
  patient?: AppointmentPatientSummary | null;
  doctor?: AppointmentDoctorSummary | null;
  service?: AppointmentServiceSummary | null;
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

