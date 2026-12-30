import { api } from "@/lib/api";

export const assessmentService = {
  async getAssessments(params?: any) {
    const res = await api.get("/assessments", { params });
    return res.data;
  },
  async startAssessment(id: string) {
    const res = await api.post(`/assessments/${id}/start`);
    return res.data;
  },
  async getAttempts(id: string) {
    const res = await api.get(`/assessments/${id}/attempts`);
    return res.data;
  },
  async submitAssessment(attemptId: string, answers: any) {
    const res = await api.post(`/assessment-attempts/${attemptId}/submit`, { answers });
    return res.data;
  },
  async gradeAttempt(attemptId: string, grades: Array<{ question_id: string; score_awarded: number }>) {
    const res = await api.post(`/assessment-attempts/${attemptId}/grade`, { grades });
    return res.data;
  },
  async getAssessment(id: string) {
    const res = await api.get(`/assessments/${id}`);
    return res.data;
  },
  async createAssessment(data: any) {
    const res = await api.post("/assessments", data);
    return res.data;
  },
  async updateAssessment(id: string, data: any) {
    const res = await api.patch(`/assessments/${id}`, data);
    return res.data;
  },
  async deleteAssessment(id: string) {
    const res = await api.delete(`/assessments/${id}`);
    return res.data;
  },
  async getResults(params?: any) {
    const res = await api.get("/assessment-results", { params });
    return res.data;
  },
  // Question bank
  async getQuestions(params?: any) {
    const res = await api.get("/questions", { params });
    return res.data;
  },
  async createQuestion(data: any) {
    const res = await api.post("/questions", data);
    return res.data;
  },
  async updateQuestion(id: string, data: any) {
    const res = await api.patch(`/questions/${id}`, data);
    return res.data;
  },
  async deleteQuestion(id: string) {
    const res = await api.delete(`/questions/${id}`);
    return res.data;
  },
  // Remedial
  async getRemedials(params?: any) {
    const res = await api.get("/remedials", { params });
    return res.data;
  },
  async createRemedial(data: any) {
    const res = await api.post("/remedials", data);
    return res.data;
  },
  async updateRemedial(id: string, data: any) {
    const res = await api.patch(`/remedials/${id}`, data);
    return res.data;
  },
};
