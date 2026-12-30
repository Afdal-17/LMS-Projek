import { api } from "@/lib/api";

export const systemService = {
  // Users
  async getUsers(params?: any) {
    const res = await api.get("/users", { params });
    return res.data;
  },
  async createUser(data: any) {
    const res = await api.post("/users", data);
    return res.data;
  },
  async updateUser(id: string, data: any) {
    const res = await api.patch(`/users/${id}`, data);
    return res.data;
  },
  async toggleUserStatus(id: string) {
    const res = await api.post(`/users/${id}/toggle-status`);
    return res.data;
  },
  // Roles & permissions
  async getRoles(params?: any) {
    const res = await api.get("/roles", { params });
    return res.data;
  },
  async createRole(data: any) {
    const res = await api.post("/roles", data);
    return res.data;
  },
  async updateRole(id: string, data: any) {
    const res = await api.patch(`/roles/${id}`, data);
    return res.data;
  },
  async getPermissions() {
    const res = await api.get("/permissions");
    return res.data;
  },
  // System settings
  async getSettings() {
    const res = await api.get("/system-settings");
    return res.data;
  },
  async updateSetting(key: string, value: any) {
    const res = await api.put(`/system-settings/${key}`, { value });
    return res.data;
  },
};
