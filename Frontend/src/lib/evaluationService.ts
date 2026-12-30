import { api } from "@/lib/api";

export const evaluationService = {
  async getPracticalEvaluations(params?: any) {
    const res = await api.get("/practical-evaluations", { params });
    return res.data;
  },
  async createPracticalEvaluation(data: any) {
    const res = await api.post("/practical-evaluations", data);
    return res.data;
  },
  async getPracticalEvaluationDetail(id: string) {
    const res = await api.get(`/practical-evaluations/${id}`);
    return res.data;
  },
  async updatePracticalEvaluation(id: string, data: any) {
    const res = await api.patch(`/practical-evaluations/${id}`, data);
    return res.data;
  },
  async deletePracticalEvaluation(id: string) {
    const res = await api.delete(`/practical-evaluations/${id}`);
    return res.data;
  },
  async submitPracticalEvaluation(id: string) {
    const res = await api.post(`/practical-evaluations/${id}/submit`);
    return res.data;
  },
  async publishPracticalEvaluation(id: string) {
    const res = await api.post(`/practical-evaluations/${id}/publish`);
    return res.data;
  },
  async scheduleReEvaluation(id: string, data: any) {
    const res = await api.post(`/practical-evaluations/${id}/schedule-re-evaluation`, data);
    return res.data;
  },
  // Rubrics
  async getRubrics(params?: any) {
    const res = await api.get("/evaluation-rubrics", { params });
    return res.data;
  },
  async getRubric(id: string) {
    const res = await api.get(`/evaluation-rubrics/${id}`);
    return res.data;
  },
  async createRubric(data: any) {
    const res = await api.post("/evaluation-rubrics", data);
    return res.data;
  },
  async updateRubric(id: string, data: any) {
    const res = await api.patch(`/evaluation-rubrics/${id}`, data);
    return res.data;
  },
  async deleteRubric(id: string) {
    const res = await api.delete(`/evaluation-rubrics/${id}`);
    return res.data;
  },
};
