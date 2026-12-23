import axios from "axios";

const API_PREFIX = import.meta.env.VITE_API_PREFIX ?? "";
const api = axios.create({
  baseURL: `${API_PREFIX}/api`,
  withCredentials: true,
});

let refreshing = false;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;

    if (
      error.response?.status === 401 &&
      !original._retry &&
      !original.url?.includes("/auth/")
    ) {
      original._retry = true;
      if (!refreshing) {
        refreshing = true;
        try {
          await axios.post(
            `${API_PREFIX}/api/auth/token/refresh/`,
            {},
            { withCredentials: true },
          );
          refreshing = false;
          return api(original);
        } catch (e) {
          refreshing = false;
          return Promise.reject(e);
        }
      }
    }
    return Promise.reject(error);
  },
);

export default api;
