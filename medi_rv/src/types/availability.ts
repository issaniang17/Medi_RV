export type DayOfWeek =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

export interface DoctorAvailability {
  id: string;
  day: DayOfWeek;
  startTime: string;
  endTime: string;
}

export interface DoctorUnavailability {
  id: string;
  date: string;
  isFullDay: boolean;
  startTime: string | null;
  endTime: string | null;
  reason: string | null;
}

export interface DoctorAvailabilityPayload {
  day: DayOfWeek;
  startTime: string;
  endTime: string;
}

export interface DoctorUnavailabilityPayload {
  date: string;
  isFullDay: boolean;
  startTime?: string | null;
  endTime?: string | null;
  reason?: string | null;
}
