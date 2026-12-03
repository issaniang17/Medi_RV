import type { UserRole } from "./auth";

export type DoctorApplicationStatus = "pending" | "approved" | "rejected";

export interface DoctorApplication {
  account: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    gender: "male" | "female" | null;
  };
  profile: {
    id: string;
    specialty: string;
    professionalNumber: string;
    address: string;
    city: string;
    establishmentName: string;
    status: DoctorApplicationStatus;
    rejectionReason: string | null;
    createdAt: string;
  };
}

export interface AdminUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

export interface AdminCreateUserPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
  role: UserRole;
  gender?: "male" | "female";
  specialty?: string;
  professionalNumber?: string;
  address?: string;
  city?: string;
  establishmentName?: string;
}

export interface AdminCreatedUser extends AdminUser {
  gender: "male" | "female" | null;
  doctorProfile: {
    id: string;
    specialty: string;
    professionalNumber: string;
    address: string;
    city: string;
    establishmentName: string;
    status: "pending" | "approved" | "rejected";
  } | null;
}

export interface AdminUserListParams {
  page: number;
  limit: number;
  search?: string;
  role?: UserRole;
  isActive?: boolean;
}

export interface AdminUserListResponse {
  data: AdminUser[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export type AdminAppointmentStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "cancelled"
  | "completed";

export interface AdminDashboardStats {
  totalPatients: number;
  totalDoctors: number;
  pendingDoctors: number;
  approvedDoctors: number;
  activeAccounts: number;
  inactiveAccounts: number;
  totalAppointments: number;
  appointmentsByStatus: Record<AdminAppointmentStatus, number>;
}
