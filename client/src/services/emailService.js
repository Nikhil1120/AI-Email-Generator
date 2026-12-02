import axios from "axios";
const LOCAL_API_BASE = "http://localhost:5001/api";
const defaultApiBase = LOCAL_API_BASE;
 

const api = axios.create({
  baseURL:
      defaultApiBase,
});

export const generateEmailRequest = async (payload) => {
  const response = await api.post("/generate-email", payload);
  return response.data;
};
