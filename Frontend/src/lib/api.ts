import axios, { type InternalAxiosRequestConfig } from "axios";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "/api/v1",
  withCredentials: true,
  xsrfCookieName: "XSRF-TOKEN",
  xsrfHeaderName: "X-XSRF-TOKEN",
  headers: {
    Accept: "application/json",
  },
});

api.interceptors.request.use(async (config) => {
  if (typeof window !== "undefined") {
    const method = (config.method || "get").toLowerCase();
    const isMutation = ["post", "put", "patch", "delete"].includes(method);
    const hasXsrf = document.cookie.split("; ").some((c) => c.startsWith("XSRF-TOKEN="));
    if (isMutation && !hasXsrf && !config.url?.includes("/csrf-cookie")) {
      await axios.get(`${config.baseURL || "/api/v1"}/csrf-cookie`, { withCredentials: true });
    }

    const locale =
      localStorage.getItem("employee-locale") ||
      document.documentElement.lang ||
      "id";
    if (config.headers) {
      config.headers["Accept-Language"] = locale === "en" ? "en" : "id";
    }
  }
  return config;
});

let isRedirectingToLogin = false;

// Retry hanya untuk GET (idempoten) yang gagal sesaat: error jaringan
// tanpa respons, atau status 5xx. Menangani blip koneksi DB remote
// (192.168.102.34) tanpa mempertaruhkan request mutasi yang dobel.
const GET_RETRY_DELAYS_MS = [800, 2000];

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error?.config as (InternalAxiosRequestConfig & { __retryCount?: number }) | undefined;
    if (config) {
      const method = (config.method || "get").toLowerCase();
      const status = (error?.response as { status?: number } | undefined)?.status;
      const isTransient = status === undefined || status >= 500;
      const attempt = config.__retryCount ?? 0;
      if (method === "get" && isTransient && attempt < GET_RETRY_DELAYS_MS.length) {
        config.__retryCount = attempt + 1;
        await new Promise((resolve) => setTimeout(resolve, GET_RETRY_DELAYS_MS[attempt]));
        return api(config);
      }
    }

    if (
      typeof window !== "undefined" &&
      error?.response?.status === 401 &&
      !window.location.pathname.startsWith("/login") &&
      !window.location.pathname.startsWith("/verify-certificate")
    ) {
      localStorage.removeItem("auth_user");
      if (!isRedirectingToLogin) {
        isRedirectingToLogin = true;
        window.location.replace("/login");
      }
    }
    return Promise.reject(error);
  }
);

export function getApiErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as
      | { error?: { message?: string; details?: Record<string, string[]> }; message?: string }
      | undefined;
    if (data?.error?.details) {
      const firstKey = Object.keys(data.error.details)[0];
      const firstMsg = firstKey ? data.error.details[firstKey]?.[0] : undefined;
      if (firstMsg) return firstMsg;
    }
    if (data?.error?.message) return data.error.message;
    if (data?.message) return data.message;
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
