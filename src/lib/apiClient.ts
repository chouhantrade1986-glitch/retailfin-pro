export type ApiMode = "local" | "api";

export interface ApiRequestOptions extends RequestInit {
  data?: unknown;
  timeoutMs?: number;
  idempotencyKey?: string;
  token?: string;
}

export interface ApiContractResponse<T> {
  data: T;
  source: ApiMode;
}

export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(message: string, status: number, code: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const API_ENDPOINTS = {
  authLogin: "/auth/login",
  authMpin: "/auth/mpin",
  wallet: "/wallet",
  ledger: "/ledger",
  dmt: "/transactions/dmt",
  payout: "/transactions/payout",
  walletTransfer: "/transactions/wallet-transfer",
  kyc: "/kyc",
  gstProfiles: "/gst-profiles",
  tickets: "/tickets",
} as const;

const mode: ApiMode = import.meta.env.VITE_API_MODE === "api" ? "api" : "local";
const baseUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, "") ?? "";
const defaultTimeoutMs = 15_000;

function readStoredToken() {
  try {
    return localStorage.getItem("rfp_access_token") ?? undefined;
  } catch {
    return undefined;
  }
}

function createIdempotencyKey() {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

export const apiClient = {
  mode,

  async request<T>(path: string, options: ApiRequestOptions = {}): Promise<ApiContractResponse<T>> {
    if (mode === "local") {
      throw new Error("Local demo mode does not call the production API. Use the demo state handlers.");
    }
    if (!baseUrl) {
      throw new Error("VITE_API_BASE_URL is required when VITE_API_MODE=api.");
    }

    const {
      data,
      timeoutMs = defaultTimeoutMs,
      idempotencyKey,
      token,
      signal,
      ...fetchOptions
    } = options;
    const headers = new Headers(fetchOptions.headers);
    headers.set("Accept", "application/json");
    const accessToken = token ?? readStoredToken();
    if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);
    if (data !== undefined) headers.set("Content-Type", "application/json");
    if (idempotencyKey) headers.set("Idempotency-Key", idempotencyKey);

    const controller = new AbortController();
    const abortFromCaller = () => controller.abort(signal?.reason);
    if (signal?.aborted) controller.abort(signal.reason);
    else signal?.addEventListener("abort", abortFromCaller, { once: true });
    const timeout = window.setTimeout(() => controller.abort(new DOMException("Request timed out", "TimeoutError")), timeoutMs);

    try {
      const response = await fetch(`${baseUrl}${path}`, {
        ...fetchOptions,
        headers,
        signal: controller.signal,
        body: data === undefined ? fetchOptions.body : JSON.stringify(data),
      });
      let payload: unknown = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }
      if (!response.ok) {
        const details = payload as { error?: string; code?: string } | null;
        throw new ApiError(
          details?.error || `API request failed (${response.status}).`,
          response.status,
          details?.code || "API_REQUEST_FAILED",
          payload,
        );
      }
      return { data: payload as T, source: "api" };
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (controller.signal.aborted) {
        throw new ApiError(
          signal?.aborted ? "Request aborted." : "Request timed out.",
          408,
          signal?.aborted ? "REQUEST_ABORTED" : "REQUEST_TIMEOUT",
        );
      }
      throw new ApiError("Network request failed.", 0, "NETWORK_ERROR", error);
    } finally {
      window.clearTimeout(timeout);
      signal?.removeEventListener("abort", abortFromCaller);
    }
  },

  post<T>(path: string, data: unknown, options: ApiRequestOptions = {}) {
    return this.request<T>(path, {
      ...options,
      method: "POST",
      data,
      idempotencyKey: options.idempotencyKey ?? createIdempotencyKey(),
    });
  },
};
