import axios, { type InternalAxiosRequestConfig } from "axios";

export const AUTH_TOKEN_STORAGE_KEY = "medirdv.accessToken";
export const AUTH_SESSION_INVALIDATED_EVENT =
  "medirdv:auth-session-invalidated";

const defaultApiUrl = "http://localhost:3000/api/v1";

export class ApiError extends Error {
  readonly status: number | null;
  readonly code: string | null;

  constructor(
    message: string,
    status: number | null,
    code: string | null = null,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || defaultApiUrl,
  headers: {
    "Content-Type": "application/json",
  },
});

let invalidationEventDispatched = false;

function isUnauthenticatedAuthRequest(url?: string): boolean {
  const path = url?.split("?")[0]?.replace(/\/+$/, "") ?? "";
  return [
    "/auth/login",
    "/auth/register",
    "/auth/forgot-password",
    "/auth/reset-password",
  ].some((authPath) => path.endsWith(authPath));
}

function getSessionStorage(): Storage | undefined {
  return typeof window === "undefined" ? undefined : window.sessionStorage;
}

function hasAuthorizationHeader(
  config: InternalAxiosRequestConfig | undefined,
): boolean {
  return Boolean(config?.headers.get("Authorization"));
}

api.interceptors.request.use((config) => {
  if (!isUnauthenticatedAuthRequest(config.url)) {
    const token = getSessionStorage()?.getItem(AUTH_TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.set("Authorization", `Bearer ${token}`);
      invalidationEventDispatched = false;
    }
  }
  return config;
});

function responseMessage(data: unknown): string | undefined {
  if (typeof data === "string") return data;
  if (!data || typeof data !== "object") return undefined;

  const message = (data as { message?: unknown }).message;
  if (typeof message === "string") return message;
  if (Array.isArray(message)) {
    const messages = message.filter(
      (entry): entry is string => typeof entry === "string",
    );
    if (messages.length > 0) return messages.join(" ");
  }
  return undefined;
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (axios.isAxiosError(error)) {
    return new ApiError(
      responseMessage(error.response?.data) ??
        error.message ??
        "La requête a échoué.",
      error.response?.status ?? null,
      error.code ?? null,
    );
  }
  if (error instanceof Error) {
    return new ApiError(error.message, null);
  }
  return new ApiError("Une erreur inattendue est survenue.", null);
}

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      !isUnauthenticatedAuthRequest(error.config?.url) &&
      hasAuthorizationHeader(error.config)
    ) {
      getSessionStorage()?.removeItem(AUTH_TOKEN_STORAGE_KEY);
      if (!invalidationEventDispatched && typeof window !== "undefined") {
        invalidationEventDispatched = true;
        window.dispatchEvent(new Event(AUTH_SESSION_INVALIDATED_EVENT));
      }
    }

    return Promise.reject(toApiError(error));
  },
);
