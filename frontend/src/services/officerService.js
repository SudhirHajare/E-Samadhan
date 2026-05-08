import api from './api';

const officerService = {
  /**
   * Get issues in officer's ward
   */
  getWardIssues: async (params = {}) => {
    const res = await api.get('/officer/issues', { params });
    return res.data;
  },

  /**
   * Get issues assigned to this officer
   */
  getAssignedIssues: async (params = {}) => {
    const res = await api.get('/officer/assigned', { params });
    return res.data;
  },

  /**
   * Get officer performance stats
   */
  getStats: async () => {
    const res = await api.get('/officer/stats');
    return res.data;
  },
};

export default officerService;
