import { api } from "@/lib/api";

export interface SopItem {
  id: string;
  sop_code: string;
  title: string;
  category: {
    code?: string;
    name?: string;
    risk_level?: string;
  };
  status: string;
  is_mandatory: boolean;
  requires_assessment: boolean;
  versions_count: number;
  current_version?: {
    id: string;
    version_number: string;
    status: string;
    effective_date?: string | null;
  };
}

export interface SopAssignment {
  assignment_id: string;
  sop_id: string;
  sop_code: string;
  title: string;
  version_id: string;
  version_number: string;
  effective_date: string;
  due_at: string;
  status: string;
  requires_assessment: boolean;
  file_url?: string;
}

export interface SopResponse {
  data: SopItem[];
  meta: {
    timestamp: string;
    locale: string;
    total: number;
  };
}

export interface SopCategoryItem {
  code: string;
  name: string;
  name_id: string;
  name_en: string;
  risk_level: string;
  sops_count: number;
}

export interface SopAssignmentsResponse {
  data: SopAssignment[];
  meta: {
    timestamp: string;
    locale: string;
    total: number;
  };
}

export const sopService = {
  async getSops(params?: { status?: string; category?: string; q?: string }): Promise<SopResponse> {
    const response = await api.get<SopResponse>("/sops", { params });
    return response.data;
  },

  async getSopDetail(id: string): Promise<{ data: any }> {
    const response = await api.get<{ data: any }>(`/sops/${id}`);
    return response.data;
  },

  async getCategories(): Promise<{ data: SopCategoryItem[]; meta: { timestamp: string; locale: string } }> {
    const response = await api.get("/sop-categories");
    return response.data;
  },

  async getMyAssignments(): Promise<SopAssignmentsResponse> {
    const response = await api.get<SopAssignmentsResponse>("/sop-assignments/my");
    return response.data;
  },

  async acknowledgeSop(versionId: string): Promise<any> {
    const response = await api.post(`/sop-versions/${versionId}/acknowledge`);
    return response.data;
  },

  async createSop(data: any, onUploadProgress?: (percent: number) => void) {
    const res = await api.post("/sops", data, {
      onUploadProgress: (event) => {
        if (onUploadProgress && event.total) {
          onUploadProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)));
        }
      },
    });
    return res.data;
  },

  async updateSop(id: string, data: any) {
    const res = await api.patch(`/sops/${id}`, data);
    return res.data;
  },

  async archiveSop(id: string) {
    const res = await api.post(`/sops/${id}/archive`);
    return res.data;
  },

  async getSopCompliance(id: string, params?: any) {
    const res = await api.get(`/sops/${id}/compliance`, { params });
    return res.data;
  },

  async getComplianceList(params?: any) {
    const res = await api.get("/sop-compliance", { params });
    return res.data;
  },

  // Versi SOP (workflow: upload → submit → approve → publish)
  async createVersion(sopId: string, data: any) {
    const res = await api.post(`/sops/${sopId}/versions`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  },

  async submitVersion(sopId: string, versionId: string) {
    const res = await api.post(`/sops/${sopId}/versions/${versionId}/submit`);
    return res.data;
  },

  async approveVersion(sopId: string, versionId: string, decision: "approved" | "rejected", note?: string) {
    const res = await api.post(`/sops/${sopId}/versions/${versionId}/approve`, { decision, note });
    return res.data;
  },

  async publishVersion(sopId: string, versionId: string) {
    const res = await api.post(`/sops/${sopId}/versions/${versionId}/publish`);
    return res.data;
  },

  async downloadVersion(sopId: string, versionId: string) {
    const res = await api.get<{ data: { url: string; file_checksum: string; version_number: string; expires_in: number } }>(
      `/sops/${sopId}/versions/${versionId}/download`
    );
    return res.data;
  },
};
