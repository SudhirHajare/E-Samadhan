import api from './api';

const adminService = {
  /**
   * Get system-wide statistics
   */
  getStats: async () => {
    const res = await api.get('/admin/stats');
    return res.data;
  },

  /**
   * Get all officers
   */
  getOfficers: async () => {
    const res = await api.get('/admin/officers');
    return res.data;
  },

  /**
   * Create a new officer
   */
  createOfficer: async (data) => {
    const res = await api.post('/admin/officers', data);
    return res.data;
  },

  /**
   * Assign ward to officer
   */
  assignWard: async (officerId, data) => {
    const res = await api.put(`/admin/officers/${officerId}/assign-ward`, data);
    return res.data;
  },

  /**
   * Assign issue to officer
   */
  assignIssue: async (issueId, officerId) => {
    const res = await api.put(`/admin/issues/${issueId}/assign`, {
      officerId,
    });
    return res.data;
  },

  /**
   * Get all users
   */
  getUsers: async (params = {}) => {
    const res = await api.get('/admin/users', { params });
    return res.data;
  },

  /**
   * Toggle user active status
   */
  toggleUserActive: async (userId) => {
    const res = await api.put(`/admin/users/${userId}/toggle-active`);
    return res.data;
  },
};

export default adminService;
