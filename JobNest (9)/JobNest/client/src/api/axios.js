import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' }
});

// After explicit logout, stop all auto-refresh
let _loggedOut = false;
export const markLoggedOut = () => { _loggedOut = true; };
export const markLoggedIn  = () => { _loggedOut = false; };

// Attach access token to every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('jn_access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
}, err => Promise.reject(err));

// Auto-refresh when 401 received
let isRefreshing = false;
let queue        = [];

const drainQueue = (err, token = null) => {
  queue.forEach(p => err ? p.reject(err) : p.resolve(token));
  queue = [];
};

api.interceptors.response.use(
  res => res,
  async err => {
    const orig = err.config;

    if (_loggedOut)                        return Promise.reject(err);
    if (orig.url?.includes('/auth/refresh')) return Promise.reject(err); // prevent loop
    if (err.response?.status !== 401)      return Promise.reject(err);
    if (orig._retry)                       return Promise.reject(err);

    if (isRefreshing) {
      return new Promise((resolve, reject) => queue.push({ resolve, reject }))
        .then(token => {
          orig.headers.Authorization = `Bearer ${token}`;
          return api(orig);
        });
    }

    orig._retry  = true;
    isRefreshing = true;

    try {
      const { data } = await axios.post('/api/auth/refresh', {}, { withCredentials: true });
      const { accessToken } = data;
      localStorage.setItem('jn_access_token', accessToken);
      api.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
      drainQueue(null, accessToken);
      orig.headers.Authorization = `Bearer ${accessToken}`;
      return api(orig);
    } catch (refreshErr) {
      drainQueue(refreshErr, null);
      localStorage.removeItem('jn_access_token');
      return Promise.reject(refreshErr);
    } finally {
      isRefreshing = false;
    }
  }
);

export default api;
