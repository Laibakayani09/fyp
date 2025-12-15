import apiClient from "@/app/lib/apiClient";

export const authService = {
    async register(userData) {
        const response = await apiClient.post("/api/users/register/", userData);
        return response.data;
    },

    async login(credentials) {
        const response = await apiClient.post("/api/users/login/", credentials);
        return response.data;
    },

    async verifyEmail(uid, token) {
        const response = await apiClient.post("/api/users/verify-email/", { uid, token });
        return response.data;
    },
};
