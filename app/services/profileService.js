const API_URL = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/profile`;

// Helper for authenticated requests
const authHeader = () => {
    const token = localStorage.getItem("accessToken");
    return token ? { "Authorization": `Bearer ${token}` } : {};
};

const handleResponse = async (response) => {
    if (!response.ok) {
        if (response.status === 401) {
            // Handle unauthorized (optional: trigger logout)
            window.location.href = "/auth/signin";
        }
        const errorData = await response.json().catch(() => ({}));
        throw new Error(JSON.stringify(errorData) || "API Error");
    }
    return response.json();
};

export const profileService = {
    // --- Main Profile (Bio-Data) ---
    async getProfile() {
        const response = await fetch(`${API_URL}/`, {
            headers: { ...authHeader() }
        });
        return handleResponse(response);
    },

    async updateProfile(data) {
        const response = await fetch(`${API_URL}/`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                ...authHeader()
            },
            body: JSON.stringify(data)
        });
        return handleResponse(response);
    },

    // --- Education ---
    async getEducation() {
        const response = await fetch(`${API_URL}/education/`, {
            headers: { ...authHeader() }
        });
        return handleResponse(response);
    },

    async addEducation(data) {
        const response = await fetch(`${API_URL}/education/`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...authHeader()
            },
            body: JSON.stringify(data)
        });
        return handleResponse(response);
    },

    async deleteEducation(id) {
        const response = await fetch(`${API_URL}/education/${id}/`, {
            method: "DELETE",
            headers: { ...authHeader() }
        });
        if (!response.ok) throw new Error("Failed to delete");
        return true;
    },

    // --- Language Tests ---
    async getLanguageTests() {
        const response = await fetch(`${API_URL}/language-tests/`, {
            headers: { ...authHeader() }
        });
        return handleResponse(response);
    },

    async addLanguageTest(data) {
        const response = await fetch(`${API_URL}/language-tests/`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...authHeader()
            },
            body: JSON.stringify(data)
        });
        return handleResponse(response);
    },

    async deleteLanguageTest(id) {
        const response = await fetch(`${API_URL}/language-tests/${id}/`, {
            method: "DELETE",
            headers: { ...authHeader() }
        });
        if (!response.ok) throw new Error("Failed to delete");
        return true;
    },

    // --- Travel History ---
    async getTravelHistory() {
        const response = await fetch(`${API_URL}/travel-history/`, {
            headers: { ...authHeader() }
        });
        return handleResponse(response);
    },

    async addTravelHistory(data) {
        const response = await fetch(`${API_URL}/travel-history/`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...authHeader()
            },
            body: JSON.stringify(data)
        });
        return handleResponse(response);
    },

    async deleteTravelHistory(id) {
        const response = await fetch(`${API_URL}/travel-history/${id}/`, {
            method: "DELETE",
            headers: { ...authHeader() }
        });
        if (!response.ok) throw new Error("Failed to delete");
        return true;
    },

    // --- Financial Profile ---
    async getFinancialProfile() {
        const response = await fetch(`${API_URL}/financial/`, {
            headers: { ...authHeader() }
        });
        return handleResponse(response);
    },

    async updateFinancialProfile(data) {
        const response = await fetch(`${API_URL}/financial/`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                ...authHeader()
            },
            body: JSON.stringify(data)
        });
        return handleResponse(response);
    },
};
