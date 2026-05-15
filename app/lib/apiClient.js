import axios from "axios";

// Environment variable for API URL (fallback to same origin or localhost in dev)
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const apiClient = axios.create({
    baseURL: API_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

// Flag to prevent multiple refresh calls
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
    failedQueue.forEach(prom => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });

    failedQueue = [];
};

// 1. Request Interceptor: Attach Access Token
apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("accessToken");
        if (token) {
            config.headers["Authorization"] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// 2. Response Interceptor: Handle 401 & Refresh
apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response && error.response.status === 401 && !originalRequest._retry) {

            // Check if this was already a refresh attempt that failed
            if (originalRequest.url.includes('/token/refresh/')) {
                // Refresh failed -> Logout
                localStorage.removeItem("accessToken");
                localStorage.removeItem("refreshToken");
                localStorage.removeItem("userRole");
                window.location.href = "/auth/signin";
                return Promise.reject(error);
            }

            if (isRefreshing) {
                // If already refreshing, queue this request
                return new Promise(function (resolve, reject) {
                    failedQueue.push({ resolve, reject });
                }).then(token => {
                    originalRequest.headers['Authorization'] = 'Bearer ' + token;
                    return apiClient(originalRequest);
                }).catch(err => {
                    return Promise.reject(err);
                });
            }

            originalRequest._retry = true;
            isRefreshing = true;

            const refreshToken = localStorage.getItem("refreshToken");

            if (!refreshToken) {
                // No refresh token -> Logout
                window.location.href = "/auth/signin";
                return Promise.reject(error);
            }

            try {
                // Attempt Refresh
                const response = await axios.post(`${API_URL}/api/users/token/refresh/`, {
                    refresh: refreshToken
                });

                const { access } = response.data;

                // Save new token
                localStorage.setItem("accessToken", access);

                // Update header
                apiClient.defaults.headers.common['Authorization'] = 'Bearer ' + access;
                originalRequest.headers['Authorization'] = 'Bearer ' + access;

                // Process queued requests
                processQueue(null, access);
                isRefreshing = false;

                return apiClient(originalRequest);

            } catch (refreshError) {
                // Refresh failed (expired/invalid) -> Logout
                processQueue(refreshError, null);
                isRefreshing = false;

                localStorage.removeItem("accessToken");
                localStorage.removeItem("refreshToken");
                localStorage.removeItem("userRole");
                window.location.href = "/auth/signin";

                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default apiClient;
