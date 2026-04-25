import axios from 'axios';
import { TOKEN_KEY } from './storage';

const baseURL = import.meta.env.VITE_API_URL ?? '';

export const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
