import apiClient from "@/app/lib/apiClient";

export const profileService = {
    // --- Main Profile (Bio-Data) ---
    async getProfile() {
        const response = await apiClient.get("/api/profile/");
        return response.data;
    },

    async updateProfile(data) {
        const response = await apiClient.put("/api/profile/", data);
        return response.data;
    },

    // --- Education ---
    async getEducation() {
        const response = await apiClient.get("/api/profile/education/");
        return response.data;
    },

    async addEducation(data) {
        const response = await apiClient.post("/api/profile/education/", data);
        return response.data;
    },

    async deleteEducation(id) {
        await apiClient.delete(`/api/profile/education/${id}/`);
        return true;
    },

    // --- Language Tests ---
    async getLanguageTests() {
        const response = await apiClient.get("/api/profile/language-tests/");
        return response.data;
    },

    async addLanguageTest(data) {
        const response = await apiClient.post("/api/profile/language-tests/", data);
        return response.data;
    },

    async deleteLanguageTest(id) {
        await apiClient.delete(`/api/profile/language-tests/${id}/`);
        return true;
    },

    // --- Travel History ---
    async getTravelHistory() {
        const response = await apiClient.get("/api/profile/travel-history/");
        return response.data;
    },

    async addTravelHistory(data) {
        const response = await apiClient.post("/api/profile/travel-history/", data);
        return response.data;
    },

    async deleteTravelHistory(id) {
        await apiClient.delete(`/api/profile/travel-history/${id}/`);
        return true;
    },

    // --- Financial Profile ---
    async getFinancialProfile() {
        const response = await apiClient.get("/api/profile/financial/");
        return response.data;
    },

    async updateFinancialProfile(data) {
        const response = await apiClient.put("/api/profile/financial/", data);
        return response.data;
    },
};
