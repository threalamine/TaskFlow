import axios from 'axios';

export const TOKEN_KEY = 'taskflow_token';

const SLOW_AFTER_MS = 4000;

let pending = 0;
let slowTimer = null;

const announce = (slow) => {
    window.dispatchEvent(new CustomEvent('api:slow', { detail: slow }));
};

const requestStarted = () => {
    pending += 1;

    if (pending === 1) {
        slowTimer = setTimeout(() => announce(true), SLOW_AFTER_MS);
    }
};

const requestFinished = () => {
    pending = Math.max(0, pending - 1);

    if (pending === 0) {
        clearTimeout(slowTimer);
        announce(false);
    }
};

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    timeout: 90000,
});

api.interceptors.request.use((config) => {
    requestStarted();

    const token = localStorage.getItem(TOKEN_KEY);

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

api.interceptors.response.use(
    (response) => {
        requestFinished();
        return response;
    },
    (error) => {
        requestFinished();

        const onAuthPage = ['/login', '/register'].includes(
            window.location.pathname
        );

        if (
            error.response?.status === 401 &&
            localStorage.getItem(TOKEN_KEY) &&
            !onAuthPage
        ) {
            localStorage.removeItem(TOKEN_KEY);
            window.location.href = '/login';
        }

        return Promise.reject(error);
    }
);

export default api;