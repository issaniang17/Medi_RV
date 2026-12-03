export type UserRole = "patient" | "doctor" | "admin";

export type DoctorStatus = "pending" | "approved" | "rejected" | null;

export interface PublicUserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: UserRole;
  doctorStatus: DoctorStatus;
}

export interface UserProfile extends PublicUserProfile {
  rejectionReason: string | null;
}

export type AuthenticatedUser = PublicUserProfile & {
  rejectionReason?: string | null;
};

export interface LoginResponse {
  accessToken: string;
  user: PublicUserProfile;
}

export interface RegisterPatientPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
  gender?: "male" | "female";
}

export interface DoctorApplicationPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
  gender?: "male" | "female";
  specialty: string;
  professionalNumber: string;
  address: string;
  city: string;
  establishmentName: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}
