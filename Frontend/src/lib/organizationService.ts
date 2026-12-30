import { api } from "@/lib/api";

export const organizationService = {
  // Employees
  async getEmployees(params?: any) {
    const res = await api.get("/employees", { params });
    return res.data;
  },
  async createEmployee(data: any) {
    const res = await api.post("/employees", data);
    return res.data;
  },
  async updateEmployee(id: string, data: any) {
    const res = await api.patch(`/employees/${id}`, data);
    return res.data;
  },
  async deleteEmployee(id: string) {
    const res = await api.delete(`/employees/${id}`);
    return res.data;
  },
  // Atasan (employee_managers) — manager_id null untuk membersihkan
  async setEmployeeManager(id: string, managerId: string | null) {
    const res = await api.put(`/employees/${id}/manager`, { manager_id: managerId });
    return res.data;
  },
  // Departments
  async getDepartments(params?: any) {
    const res = await api.get("/departments", { params });
    return res.data;
  },
  async createDepartment(data: any) {
    const res = await api.post("/departments", data);
    return res.data;
  },
  async updateDepartment(id: string, data: any) {
    const res = await api.patch(`/departments/${id}`, data);
    return res.data;
  },
  async deleteDepartment(id: string) {
    const res = await api.delete(`/departments/${id}`);
    return res.data;
  },
  // Positions
  async getPositions(params?: any) {
    const res = await api.get("/positions", { params });
    return res.data;
  },
  async createPosition(data: any) {
    const res = await api.post("/positions", data);
    return res.data;
  },
  async updatePosition(id: string, data: any) {
    const res = await api.patch(`/positions/${id}`, data);
    return res.data;
  },
  async deletePosition(id: string) {
    const res = await api.delete(`/positions/${id}`);
    return res.data;
  },
};
