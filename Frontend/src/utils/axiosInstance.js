import axios from "axios";

const FALLBACK_BASE_URL = import.meta.env.PROD
    ? "https://hoopit.onrender.com"
    : "http://localhost:3000";
const baseURL = import.meta.env.VITE_API_BASE_URL || FALLBACK_BASE_URL;

const TOKEN_STORAGE_KEY = "hoopit.authToken";
const AUTH_ROUTE_PATTERN = /\/api\/auth\/(login|register|google|logout|forgot-password|verify-reset-code|reset-password|me)(?:\?|$)/;
const AUTH_TIMEOUT_MESSAGE = "Signing in is taking longer than usual. Please wait and try again.";

/**
 * Persist the JWT so it survives page reloads.
 * Called after every successful login / register / google-auth response.
 */
export const saveToken = (token) => {
    if (!token) return;
    try {
        localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } catch {
        // ignore storage restrictions
    }
};

/** Remove the stored JWT (used on logout). */
export const clearToken = () => {
    try {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
        // ignore storage restrictions
    }
};

/** Read the stored JWT (may return null). */
export const getToken = () => {
    try {
        return localStorage.getItem(TOKEN_STORAGE_KEY);
    } catch {
        return null;
    }
};

const axiosInstance = axios.create({
    baseURL,
    timeout: 10000,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
});

axiosInstance.interceptors.request.use((config) => {
    const requestUrl = `${config.baseURL || baseURL}${config.url || ''}`;
    if (AUTH_ROUTE_PATTERN.test(requestUrl)) {
        config.timeout = 0;
    }

    const token = getToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error?.response?.status;

        // If the backend says 401 (token expired / invalid) and we are NOT
        // on a login/register endpoint (where 401 means wrong credentials),
        // clear all stale auth data and bounce to the login page.
        if (status === 401) {
            const url = error?.config?.url || "";
            const isAuthEndpoint =
                url.includes("/auth/login") ||
                url.includes("/auth/register") ||
                url.includes("/auth/google");

            if (!isAuthEndpoint) {
                clearToken();
                try {
                    localStorage.removeItem("hoopit.currentUser");
                } catch {
                    // ignore storage restrictions
                }

                const publicPaths = ["/", "/try-now", "/login", "/register", "/forgot-password"];
                const isPublicRoute =
                    typeof window !== "undefined" &&
                    publicPaths.some((p) => (p === "/" ? window.location.pathname === "/" : window.location.pathname.startsWith(p)));

                if (
                    typeof window !== "undefined" &&
                    !url.includes("/auth/me") &&
                    !isPublicRoute
                ) {
                    window.location.replace("/login");
                }
            }
        }

        const serverMessage =
            error?.response?.data?.message ||
            error?.response?.data?.error ||
            error?.response?.data?.details;

        const message =
            serverMessage ||
            (error?.code === 'ECONNABORTED' || /timeout/i.test(error?.message || '')
                ? AUTH_TIMEOUT_MESSAGE
                : error?.message) ||
            "Something went wrong. Please try again.";

        return Promise.reject(new Error(message));
    }
);

export default axiosInstance;
