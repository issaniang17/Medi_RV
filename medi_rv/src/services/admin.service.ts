import { api } from "./api";
import type {
  AdminUser,
  AdminCreateUserPayload,
  AdminCreatedUser,
  AdminUserListParams,
  AdminUserListResponse,
  AdminDashboardStats,
  DoctorApplication,
  DoctorApplicationStatus,
} from "../types/admin";

async function getUsers(
  params: AdminUserListParams,
): Promise<AdminUserListResponse> {
  const response = await api.get<AdminUserListResponse>("/admin/users", {
    params,
  });
  return response.data;
}

async function createUser(payload: AdminCreateUserPayload): Promise<AdminCreatedUser> {
  const response = await api.post<AdminCreatedUser>("/admin/users", payload);
  return response.data;
}

async function updateUserStatus(
  userId: string,
  isActive: boolean,
): Promise<AdminUser> {
  const response = await api.patch<AdminUser>(
    `/admin/users/${encodeURIComponent(userId)}/status`,
    { isActive },
  );
  return response.data;
}

async function getDashboardStats(): Promise<AdminDashboardStats> {
  const response = await api.get<AdminDashboardStats>(
    "/admin/dashboard/stats",
  );
  return response.data;
}

async function getDoctorApplications(
  status?: DoctorApplicationStatus,
): Promise<DoctorApplication[]> {
  const response = status
    ? await api.get<DoctorApplication[]>("/admin/doctors/applications", {
        params: { status },
      })
    : await api.get<DoctorApplication[]>("/admin/doctors/applications");

  return response.data;
}

async function approveDoctorApplication(
  doctorId: string,
): Promise<DoctorApplication> {
  const response = await api.patch<DoctorApplication>(
    `/admin/doctors/${encodeURIComponent(doctorId)}/status`,
    { status: "approved" },
  );
  return response.data;
}

async function rejectDoctorApplication(
  doctorId: string,
  rejectionReason: string,
): Promise<DoctorApplication> {
  const response = await api.patch<DoctorApplication>(
    `/admin/doctors/${encodeURIComponent(doctorId)}/status`,
    { status: "rejected", rejectionReason },
  );
  return response.data;
}

async function reopenDoctorApplication(
  doctorId: string,
): Promise<DoctorApplication> {
  const response = await api.patch<DoctorApplication>(
    `/admin/doctors/${encodeURIComponent(doctorId)}/reopen`,
  );
  return response.data;
}

export const adminService = {
  createUser,
  getUsers,
  updateUserStatus,
  getDashboardStats,
  getDoctorApplications,
  approveDoctorApplication,
  rejectDoctorApplication,
  reopenDoctorApplication,
};
