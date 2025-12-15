export const API_URL = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}`;

export const authService = {
    async register(userData) {
        const response = await fetch(`${API_URL}/api/users/register/`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(userData),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(JSON.stringify(errorData));
        }

        return response.json();
    },

    async login(credentials) {
        const response = await fetch(`${API_URL}/api/users/login/`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(credentials),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(JSON.stringify(errorData));
        }

        return response.json();
    },

    async verifyEmail(uid, token) {
        const response = await fetch(`${API_URL}/api/users/verify-email/`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ uid, token }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(JSON.stringify(errorData));
        }

        return response.json();
    },
};
