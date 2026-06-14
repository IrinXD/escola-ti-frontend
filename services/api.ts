import axios from "axios";

const api = axios.create({
  baseURL: "https://escola-ti-backend.onrender.com",
  timeout: 15000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      console.error(`[API ${error.response.status}]`, error.response.data);
    } else if (error.request) {
      console.error("[API SEM RESPOSTA]", error.message);
    } else {
      console.error("[API ERRO]", error.message);
    }
    return Promise.reject(error);
  }
);

export default api;
