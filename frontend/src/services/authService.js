import api from './api';

const authService = {
  /**
   * Register a new citizen account
   */
  register: async (data) => {
    const res = await api.post('/auth/register', data);
    return res.data;
  },

  /**
   * Login with email and password
   */
  login: async (credentials) => {
    const res = await api.post('/auth/login', credentials);
    return res.data;
  },

  /**
   * Get current user profile
   */
  getProfile: async () => {
    const res = await api.get('/auth/me');
    return res.data;
  },

  /**
   * Update profile (name, phone)
   */
  updateProfile: async (data) => {
    const res = await api.put('/auth/me', data);
    return res.data;
  },

  /**
   * Change password
   */
  changePassword: async (data) => {
    const res = await api.put('/auth/change-password', data);
    return res.data;
  },
};

export default authService;
