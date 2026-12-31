import { api } from "@/lib/api";

export const reportService = {
  async getAuditLogs(params?: any) {
    const res = await api.get("/audit-logs", { params });
    return res.data;
  },
  async exportReport(reportType: string, params?: any) {
    const res = await api.get(`/reports/${reportType}/export`, { params, responseType: 'blob' });
    return res.data;
  },
  async getNotifications(params?: {
    is_read?: 0 | 1;
    event_type?: string;
    page?: number;
    per_page?: number;
  }) {
    const res = await api.get("/notifications", { params });
    return res.data;
  },
  async markNotificationRead(id: string) {
    const res = await api.post(`/notifications/${id}/read`);
    return res.data;
  },
  async markAllNotificationsRead() {
    const res = await api.post("/notifications/read-all");
    return res.data;
  },
  async getHrisSyncLogs() {
    const res = await api.get("/hris/sync-logs");
    return res.data;
  },
  async triggerHrisSync(payload: {
    records: Array<{
      employee_id: string;
      full_name: string;
      work_email: string;
      employment_status?: string;
    }>;
    trigger_type?: "manual" | "scheduled" | "webhook";
    reconcile?: boolean;
  }) {
    const res = await api.post("/hris/sync", payload);
    return res.data;
  },
  // HRIS field mappings
  async getFieldMappings() {
    const res = await api.get("/hris/field-mappings");
    return res.data;
  },
  async createFieldMapping(data: any) {
    const res = await api.post("/hris/field-mappings", data);
    return res.data;
  },
  async updateFieldMapping(id: string, data: any) {
    const res = await api.patch(`/hris/field-mappings/${id}`, data);
    return res.data;
  },
  async deleteFieldMapping(id: string) {
    const res = await api.delete(`/hris/field-mappings/${id}`);
    return res.data;
  },
};
