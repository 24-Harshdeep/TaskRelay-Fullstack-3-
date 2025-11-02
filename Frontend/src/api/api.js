import axios from 'axios';

// Create an Axios instance
const api = axios.create({
  // Use relative path so Vite can proxy /api to the backend in dev
  baseURL: '/api',
  withCredentials: true,
  // Increase timeout to 15s to allow slower dev machines / backend startup.
  timeout: 15000,
});

// Attach token from localStorage to Authorization header for API requests when available
const savedToken = (() => {
  try { return localStorage.getItem('tr_token'); } catch (e) { return null; }
})();
if (savedToken) api.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`;

export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    try { localStorage.setItem('tr_token', token); } catch (e) {}
  } else {
    delete api.defaults.headers.common['Authorization'];
    try { localStorage.removeItem('tr_token'); } catch (e) {}
  }
};

// Simple retry interceptor for transient network errors / timeouts
api.interceptors.response.use(null, async (error) => {
  const config = error.config;
  if (!config) return Promise.reject(error);

  config.__retryCount = config.__retryCount || 0;
  const MAX_RETRIES = 2;

  // Retry on network errors or timeouts
  const shouldRetry = error.code === 'ECONNABORTED' || error.message === 'Network Error' || !error.response;

  if (shouldRetry && config.__retryCount < MAX_RETRIES) {
    config.__retryCount += 1;
    const backoff = 300 * config.__retryCount;
    await new Promise(res => setTimeout(res, backoff));
    return api(config);
  }

  return Promise.reject(error);
});

export default api;