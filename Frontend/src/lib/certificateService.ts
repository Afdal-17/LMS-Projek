import { api } from "@/lib/api";

export const certificateService = {
  async getCertificates(params?: any) {
    const res = await api.get("/certificates", { params });
    return res.data;
  },
  async verifyCertificate(verificationId: string) {
    const res = await api.get(`/certificates/verify/${verificationId}`);
    return res.data;
  },
  async downloadCertificate(id: string) {
    const res = await api.get<{ data: { url: string; expires_in_seconds: number; verification_id: string } }>(
      `/certificates/${id}/download`
    );
    return res.data;
  },
  async issueCertificate(data: any) {
    const res = await api.post("/certificates", data);
    return res.data;
  },
  async revokeCertificate(id: string, revoked_reason: string) {
    const res = await api.post(`/certificates/${id}/revoke`, { revoked_reason });
    return res.data;
  },
  // Templates
  async getTemplates(params?: any) {
    const res = await api.get("/certificate-templates", { params });
    return res.data;
  },
  async createTemplate(data: FormData | Record<string, any>) {
    const res = await api.post("/certificate-templates", data);
    return res.data;
  },
  async updateTemplate(id: string, data: Record<string, any>) {
    const res = await api.patch(`/certificate-templates/${id}`, data);
    return res.data;
  },
  async uploadTemplateDesign(id: string, file: File) {
    const form = new FormData();
    form.append("template_file", file);
    const res = await api.post(`/certificate-templates/${id}/upload`, form);
    return res.data;
  },
  async deleteTemplate(id: string) {
    const res = await api.delete(`/certificate-templates/${id}`);
    return res.data;
  },
};
