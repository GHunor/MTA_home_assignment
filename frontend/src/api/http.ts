import axios from 'axios';
import { useAuthStore } from '../store/authStore';

/** Axios instance for OUR backend. Adds the login token and logs the user out locally on 401. */
export const http = axios.create({ baseURL: '/api' });

http.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

http.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401 && useAuthStore.getState().token) {
      useAuthStore.getState().clearSession();
    }
    return Promise.reject(error);
  },
);
