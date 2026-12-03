import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "../context/useAuth";
import { toApiError } from "../services/api";
import { appointmentService } from "../services/appointment.service";
import type { DoctorAppointment } from "../types/appointment";

type Action = "accept" | "reject" | "complete";
type AppointmentState =
  | { status: "loaded"; key: string; appointments: DoctorAppointment[] }
  | { status: "error"; key: string; message: string };

export function useDoctorAppointments() {
  const { user } = useAuth();
  const [state, setState] = useState<AppointmentState | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [refreshCount, setRefreshCount] = useState(0);
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const actionLock = useRef(false);
  const [now, setNow] = useState(() => Date.now());
  const requestKey = `${user?.id ?? ""}:${retryCount}:${refreshCount}`;

  useEffect(() => {
    if (!user?.id || user.role !== "doctor" || user.doctorStatus !== "approved") return;
    let current = true;
    void appointmentService.getForDoctor().then((appointments) => {
      if (current) setState({ status: "loaded", key: requestKey, appointments });
    }).catch((error: unknown) => {
      if (current) setState({ status: "error", key: requestKey, message: toApiError(error).message });
    });
    return () => { current = false; };
  }, [requestKey, user?.doctorStatus, user?.id, user?.role]);

  useEffect(() => {
    const intervalId = window.setInterval(() => setNow(Date.now()), 15_000);
    return () => window.clearInterval(intervalId);
  }, []);

  const reload = useCallback(() => setRetryCount((count) => count + 1), []);

  const hasEnded = useCallback((appointment: DoctorAppointment) => {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Dakar",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    }).formatToParts(now);
    const value = (type: Intl.DateTimeFormatPartTypes) =>
      parts.find((part) => part.type === type)?.value ?? "";
    const today = `${value("year")}-${value("month")}-${value("day")}`;
    const currentTime = `${value("hour")}:${value("minute")}:${value("second")}`;
    return appointment.date < today ||
      (appointment.date === today && appointment.endTime.slice(0, 8) < currentTime);
  }, [now]);

  const performAction = useCallback(async (appointment: DoctorAppointment, action: Action) => {
    if (actionLock.current) return;
    if (action === "accept" && appointment.status !== "pending") return;
    if (action === "reject" && appointment.status !== "pending") return;
    if (action === "complete" && (appointment.status !== "accepted" || !hasEnded(appointment))) return;

    const label = action === "accept" ? "accepter" : action === "reject" ? "refuser" : "marquer comme terminé";
    if (!window.confirm(`Confirmer : ${label} ce rendez-vous ?`)) return;

    actionLock.current = true;
    setPendingAction(appointment.id);
    try {
      if (action === "accept") await appointmentService.accept(appointment.id);
      if (action === "reject") await appointmentService.reject(appointment.id);
      if (action === "complete") await appointmentService.complete(appointment.id);
      toast.success(action === "accept" ? "Le rendez-vous a été accepté." : action === "reject" ? "Le rendez-vous a été refusé." : "Le rendez-vous est terminé.");
      setRefreshCount((count) => count + 1);
    } catch (error) {
      const apiError = toApiError(error);
      toast.error(apiError.message || "Cette action n’a pas pu être effectuée.");
    } finally {
      actionLock.current = false;
      setPendingAction(null);
    }
  }, [hasEnded]);

  const currentState = state?.key === requestKey ? state : null;

  return {
    appointments: currentState?.status === "loaded" ? currentState.appointments : [],
    isLoading: currentState === null,
    error: currentState?.status === "error" ? currentState.message : null,
    reload,
    hasEnded,
    performAction,
    pendingAction,
  };
}
