import { api } from "@/lib/api";

export interface LoginCredentials {
  email: string;
  password: string;
  remember?: boolean;
}

export interface RoleSummary {
  id: string;
  code: string;
  name: string;
  default_scope: string;
  pivot?: {
    scope_type?: string;
    scope_department_id?: string | null;
  };
}

export interface UserResponse {
  id: string;
  name?: string;
  email: string;
  preferred_language: string;
  is_active: boolean;
  last_login_at?: string | null;
  roles: RoleSummary[];
  employee?: {
    id: string;
    full_name: string;
    employee_number?: string;
    work_email: string;
    work_location?: string;
    employment_status?: string;
    department?: {
      id: string;
      code: string;
      name: string;
    };
    position?: {
      id: string;
      code: string;
      name: string;
    };
    managed_by?: Array<{
      id: string;
      full_name: string;
    }>;
    managedBy?: Array<{
      id: string;
      full_name: string;
    }>;
  };
}

export interface UserScope {
  role_code: string;
  role_name: string;
  scope_type: string;
  scope_department_id: string | null;
}

export interface LoginResponse {
  data: {
    user: UserResponse;
    token?: string;
  };
  meta: {
    timestamp: string;
    locale: string;
  };
}

export interface MeResponse {
  data: {
    user: UserResponse;
    scopes: UserScope[];
  };
  meta: {
    timestamp: string;
    locale: string;
  };
}

export function getCachedAuthUser(): UserResponse | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("auth_user");
    return raw ? (JSON.parse(raw) as UserResponse) : null;
  } catch {
    return null;
  }
}

export function getUserDisplayInfo(user: UserResponse | null, fallbackName: string, fallbackRole: string) {
  const displayName = user?.employee?.full_name || user?.email || fallbackName;
  const jobTitle = user?.employee?.position?.name || user?.roles?.[0]?.name || fallbackRole;
  const parts = displayName.trim().split(/\s+/).filter(Boolean);
  const initials =
    parts.length >= 2
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
      : displayName.slice(0, 2).toUpperCase();
  return { displayName, jobTitle, initials };
}

export function resolveHomeRoute(roles: RoleSummary[] = []): string {
  const codes = roles.map((r) => r.code?.toLowerCase());
  if (codes.includes("superadmin") || codes.includes("admin")) {
    return "/superadmin/dashboard";
  }
  if (codes.includes("hr")) {
    return "/hr/dashboard";
  }
  if (codes.includes("manager")) {
    return "/manager/dashboard";
  }
  return "/dashboard";
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    const response = await api.post<LoginResponse>("/auth/login", credentials);
    if (typeof window !== "undefined" && response.data?.data?.user) {
      localStorage.setItem("auth_user", JSON.stringify(response.data.data.user));
    }
    return response.data;
  },

  async logout(): Promise<void> {
    try {
      await api.post("/auth/logout");
    } finally {
      if (typeof window !== "undefined") {
        localStorage.removeItem("auth_user");
        localStorage.removeItem("auth_token");
      }
    }
  },

  async getCurrentUser(): Promise<UserResponse> {
    const response = await api.get<MeResponse>("/users/me");
    const payload = response.data.data;
    // Backend returns { data: { user, scopes } }
    const user = "user" in payload && payload.user ? payload.user : (payload as unknown as UserResponse);
    if (typeof window !== "undefined" && user) {
      localStorage.setItem("auth_user", JSON.stringify(user));
    }
    return user;
  },

  async getCurrentUserWithScopes(): Promise<{ user: UserResponse; scopes: UserScope[] }> {
    const response = await api.get<MeResponse>("/users/me");
    const payload = response.data.data;
    if (typeof window !== "undefined" && payload?.user) {
      localStorage.setItem("auth_user", JSON.stringify(payload.user));
    }
    return payload;
  },

  async forgotPassword(email: string): Promise<{ data: { message: string } }> {
    const response = await api.post("/auth/forgot-password", { email });
    return response.data;
  },

  async resetPassword(payload: {
    email: string;
    token: string;
    password: string;
    password_confirmation: string;
  }): Promise<{ data: { reset: boolean } }> {
    const response = await api.post("/auth/reset-password", payload);
    return response.data;
  },

  async getSsoStatus(): Promise<{ enabled: boolean; configured: boolean; provider_name: string }> {
    const response = await api.get<{
      data: { enabled: boolean; configured: boolean; provider_name: string };
    }>("/auth/sso/status");
    return response.data.data;
  },

  getSsoRedirectUrl(): string {
    const base = (process.env.NEXT_PUBLIC_API_URL || "/api/v1").replace(/\/$/, "");
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    return `${base}/auth/sso/redirect${origin ? `?origin=${encodeURIComponent(origin)}` : ""}`;
  },
};
