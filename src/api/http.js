import axios from "axios" ;

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true, // refresh token cookie
});
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;

    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const res = await api.post("/auth/refresh");
        localStorage.setItem("accessToken", res.data.token);
        original.headers.Authorization = `Bearer ${res.data.token}`;
        return api(original);
      } catch {
         // DEV MODE: do not force redirect
        console.warn("Auth refresh failed – dev mode, no redirect");
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
