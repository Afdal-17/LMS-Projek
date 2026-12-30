import { api } from "@/lib/api";

export const competencyService = {
  // Kompetensi
  async getCompetencies(params?: any) {
    const res = await api.get("/competencies", { params });
    return res.data;
  },
  async getCompetency(id: string) {
    const res = await api.get(`/competencies/${id}`);
    return res.data;
  },
  async createCompetency(data: any) {
    const res = await api.post("/competencies", data);
    return res.data;
  },
  async updateCompetency(id: string, data: any) {
    const res = await api.patch(`/competencies/${id}`, data);
    return res.data;
  },
  async deleteCompetency(id: string) {
    const res = await api.delete(`/competencies/${id}`);
    return res.data;
  },
  // Level
  async getLevels(competencyId: string) {
    const res = await api.get(`/competencies/${competencyId}/levels`);
    return res.data;
  },
  async createLevel(competencyId: string, data: any) {
    const res = await api.post(`/competencies/${competencyId}/levels`, data);
    return res.data;
  },
  async updateLevel(competencyId: string, levelId: string, data: any) {
    const res = await api.patch(`/competencies/${competencyId}/levels/${levelId}`, data);
    return res.data;
  },
  async deleteLevel(competencyId: string, levelId: string) {
    const res = await api.delete(`/competencies/${competencyId}/levels/${levelId}`);
    return res.data;
  },
  // Syarat kompetensi posisi
  async getPositionRequirements(positionId: string) {
    const res = await api.get(`/positions/${positionId}/competencies`);
    return res.data;
  },
  async createPositionRequirement(positionId: string, data: any) {
    const res = await api.post(`/positions/${positionId}/competencies`, data);
    return res.data;
  },
  async updatePositionRequirement(positionId: string, id: string, data: any) {
    const res = await api.patch(`/positions/${positionId}/competencies/${id}`, data);
    return res.data;
  },
  async deletePositionRequirement(positionId: string, id: string) {
    const res = await api.delete(`/positions/${positionId}/competencies/${id}`);
    return res.data;
  },
  // Kompetensi karyawan
  async getEmployeeCompetencies(employeeId: string) {
    const res = await api.get(`/employees/${employeeId}/competencies`);
    return res.data;
  },
  async upsertEmployeeCompetency(employeeId: string, competencyId: string, data: any) {
    const res = await api.put(`/employees/${employeeId}/competencies/${competencyId}`, data);
    return res.data;
  },
  // Gap analysis
  async getGapSummary(params?: any) {
    const res = await api.get("/competency-gap/summary", { params });
    return res.data;
  },
  async getEmployeeGap(employeeId: string) {
    const res = await api.get(`/employees/${employeeId}/competency-gap`);
    return res.data;
  },
  async getMyCompetencies() {
    const res = await api.get("/my/competencies");
    return res.data;
  },
  async getMyGap() {
    const res = await api.get("/my/competency-gap");
    return res.data;
  },
};
