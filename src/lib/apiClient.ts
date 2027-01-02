export type ApiMode = "local" | "api";

export interface ApiRequestOptions extends RequestInit {
  data?: unknown;
}

export interface ApiContractResponse<T> {
  data: T;
  source: ApiMode;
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

export const apiClient = {
  mode,

  async request<T>(path: string, options: ApiRequestOptions = {}): Promise<ApiContractResponse<T>> {
    if (mode === "local") {
      throw new Error("Local demo mode does not call the production API. Use the demo state handlers.");
    }
    if (!baseUrl) {
      throw new Error("VITE_API_BASE_URL is required when VITE_API_MODE=api.");
    }

    const headers = new Headers(options.headers);
    headers.set("Accept", "application/json");
    if (options.data !== undefined) headers.set("Content-Type", "application/json");

    const response = await fetch(`${baseUrl}${path}`, {
      ...options,
      headers,
      body: options.data === undefined ? options.body : JSON.stringify(options.data),
    });

    if (!response.ok) {
      throw new Error(`API request failed (${response.status}).`);
    }
    return { data: await response.json() as T, source: "api" };
  },

  post<T>(path: string, data: unknown) {
    return this.request<T>(path, { method: "POST", data });
  },
};
