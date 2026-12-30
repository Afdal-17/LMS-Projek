import { api } from "@/lib/api";

export const learningPathService = {
  async getLearningPaths(params?: any) {
    const res = await api.get("/learning-paths", { params });
    return res.data;
  },
  async getLearningAssignments(params?: any) {
    const res = await api.get("/learning-assignments", { params });
    return res.data;
  },
  async markCompleted(assignmentId: string) {
    const res = await api.post(`/learning-assignments/${assignmentId}/mark-completed`);
    return res.data;
  },
  async remindAssignment(assignmentId: string) {
    const res = await api.post(`/learning-assignments/${assignmentId}/remind`);
    return res.data;
  },
  async getLearningPath(id: string) {
    const res = await api.get(`/learning-paths/${id}`);
    return res.data;
  },
  async createLearningPath(data: any) {
    const res = await api.post("/learning-paths", data);
    return res.data;
  },
  async updateLearningPath(id: string, data: any) {
    const res = await api.patch(`/learning-paths/${id}`, data);
    return res.data;
  },
  async activateLearningPath(id: string) {
    const res = await api.post(`/learning-paths/${id}/activate`);
    return res.data;
  },
  async deactivateLearningPath(id: string) {
    const res = await api.post(`/learning-paths/${id}/deactivate`);
    return res.data;
  },
  // Items
  async getItems(pathId: string) {
    const res = await api.get(`/learning-paths/${pathId}/items`);
    return res.data;
  },
  async createItem(pathId: string, data: any) {
    const res = await api.post(`/learning-paths/${pathId}/items`, data);
    return res.data;
  },
  async updateItem(pathId: string, itemId: string, data: any) {
    const res = await api.patch(`/learning-paths/${pathId}/items/${itemId}`, data);
    return res.data;
  },
  async deleteItem(pathId: string, itemId: string) {
    const res = await api.delete(`/learning-paths/${pathId}/items/${itemId}`);
    return res.data;
  },
  // Assignments
  async createAssignment(data: any) {
    const res = await api.post("/learning-assignments", data);
    return res.data;
  },
  async updateAssignment(id: string, data: any) {
    const res = await api.patch(`/learning-assignments/${id}`, data);
    return res.data;
  },
  async deleteAssignment(id: string) {
    const res = await api.delete(`/learning-assignments/${id}`);
    return res.data;
  },
};
