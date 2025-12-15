import apiClient from "@/app/lib/apiClient";

export const documentService = {
    // List available document definitions (what is required)
    async getDefinitions(country = 'ALL', phase = '') {
        const params = new URLSearchParams();
        if (country) params.append('country', country);
        if (phase) params.append('phase', phase);

        const response = await apiClient.get(`/api/documents/definitions/?${params.toString()}`);
        return response.data;
    },

    // List user's uploaded documents
    async getUserDocuments() {
        const response = await apiClient.get("/api/documents/");
        return response.data;
    },

    // Upload a new document
    // formData should contain: 'file' and 'definition_slug'
    async uploadDocument(formData) {
        const response = await apiClient.post("/api/documents/", formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
        return response.data;
    }
};
