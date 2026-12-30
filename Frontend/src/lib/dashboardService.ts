import { api } from "@/lib/api";

export const dashboardService = {
  async getStats() {
    const res = await api.get("/dashboard/stats");
    return res.data;
  },
  async getHistory(params?: any) {
    const res = await api.get("/my/history", { params });
    return res.data;
  },
};
