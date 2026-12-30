import { api } from "@/lib/api";

export interface CourseItem {
  id: string;
  title: string;
  description?: string;
  status?: string;
  is_mandatory?: boolean;
}

export interface CourseProgressItem {
  id: string;
  course_id: string;
  progress_percentage: number;
  completed_lessons: number;
  total_lessons: number;
  status: string;
}

export const courseService = {
  async getCourses(params?: any) {
    const res = await api.get("/courses", { params });
    return res.data;
  },
  async getMyProgress() {
    const res = await api.get("/my/course-progress");
    return res.data;
  },
  async getCourse(id: string) {
    const res = await api.get(`/courses/${id}`);
    return res.data;
  },
  async createCourse(data: any) {
    const res = await api.post("/courses", data);
    return res.data;
  },
  async updateCourse(id: string, data: any) {
    const res = await api.patch(`/courses/${id}`, data);
    return res.data;
  },
  async deleteCourse(id: string) {
    const res = await api.delete(`/courses/${id}`);
    return res.data;
  },
  async publishCourse(id: string) {
    const res = await api.post(`/courses/${id}/publish`);
    return res.data;
  },
  async archiveCourse(id: string) {
    const res = await api.post(`/courses/${id}/archive`);
    return res.data;
  },
  // Lessons
  async getLessons(courseId: string) {
    const res = await api.get(`/courses/${courseId}/lessons`);
    return res.data;
  },
  async createLesson(courseId: string, data: any) {
    const res = await api.post(`/courses/${courseId}/lessons`, data);
    return res.data;
  },
  async updateLesson(id: string, data: any) {
    const res = await api.patch(`/lessons/${id}`, data);
    return res.data;
  },
  async publishLesson(id: string) {
    const res = await api.post(`/lessons/${id}/publish`);
    return res.data;
  },
  async archiveLesson(id: string) {
    const res = await api.post(`/lessons/${id}/archive`);
    return res.data;
  },
  // Materials
  async getMaterials(lessonId: string) {
    const res = await api.get(`/lessons/${lessonId}/materials`);
    return res.data;
  },
  async createMaterial(lessonId: string, data: any) {
    const res = await api.post(`/lessons/${lessonId}/materials`, data);
    return res.data;
  },
  async updateMaterial(id: string, data: any) {
    const res = await api.patch(`/materials/${id}`, data);
    return res.data;
  },
  async deleteMaterial(id: string) {
    const res = await api.delete(`/materials/${id}`);
    return res.data;
  },
  // Progress belajar milik sendiri
  async getMyCourseProgress(courseId: string) {
    const res = await api.get(`/my/course-progress/${courseId}`);
    return res.data;
  },
  async startCourseProgress(courseId: string) {
    const res = await api.post("/my/course-progress", { course_id: courseId });
    return res.data;
  },
  async updateMyCourseProgress(courseId: string, data: any) {
    const res = await api.patch(`/my/course-progress/${courseId}`, data);
    return res.data;
  },
  async getMyLessonProgress(params?: any) {
    const res = await api.get("/my/lesson-progress", { params });
    return res.data;
  },
  async completeLesson(lessonId: string) {
    const res = await api.post("/my/lesson-progress", {
      lesson_id: lessonId,
      is_completed: true,
      status: "completed",
    });
    return res.data;
  },
  async updateMyLessonProgress(lessonId: string, data: any) {
    const res = await api.patch(`/my/lesson-progress/${lessonId}`, data);
    return res.data;
  },
};
