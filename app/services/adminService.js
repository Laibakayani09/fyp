import apiClient from "@/app/lib/apiClient";

export const adminService = {
    async getStats() {
        const response = await apiClient.get("/api/users/admin/stats/");
        return response.data;
    },

    async getStudents({ search = "", country = "" } = {}) {
        const params = {};
        if (search) params.search = search;
        if (country) params.country = country;
        const response = await apiClient.get("/api/users/admin/students/", { params });
        return response.data;
    },

    async getStudentDetail(id) {
        const response = await apiClient.get(`/api/users/admin/students/${id}/`);
        return response.data;
    },

    async getStudentDocuments(profileId) {
        const response = await apiClient.get(`/api/documents/admin/student/${profileId}/`);
        return response.data;
    },

    async updateDocumentStatus(docId, status, rejectionReason = "") {
        const response = await apiClient.patch(`/api/documents/admin/${docId}/review/`, {
            status,
            rejection_reason: rejectionReason,
        });
        return response.data;
    },

    async runStudentAssessment(profileId, { target_country, target_degree_type, target_field = "", max_results = 20 }) {
        const response = await apiClient.post(`/api/assessments/admin/${profileId}/run/`, {
            target_country,
            target_degree_type,
            target_field,
            max_results,
        });
        return response.data;
    },

    // ── Admin Notes ───────────────────────────────────────────────────────────
    async getAdminNotes(profileId) {
        const response = await apiClient.get(`/api/profile/admin-notes/${profileId}/`);
        return response.data;
    },
    async addAdminNote(profileId, content) {
        const response = await apiClient.post(`/api/profile/admin-notes/${profileId}/`, { content });
        return response.data;
    },
    async deleteAdminNote(profileId, noteId) {
        await apiClient.delete(`/api/profile/admin-notes/${profileId}/${noteId}/`);
    },

    // ── Document Requests ────────────────────────────────────────────────────
    async getDocumentDefinitions(profileId) {
        const response = await apiClient.get(`/api/documents/admin/student/${profileId}/request/`);
        return response.data;
    },
    async requestDocument(profileId, definitionId) {
        const response = await apiClient.post(`/api/documents/admin/student/${profileId}/request/`, {
            definition_id: definitionId,
        });
        return response.data;
    },
};
