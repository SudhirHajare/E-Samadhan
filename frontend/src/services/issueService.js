import api from './api';

const issueService = {
  /**
   * Get all issues with optional filters
   */
  getIssues: async (params = {}) => {
    const res = await api.get('/issues', { params });
    return res.data;
  },

  /**
   * Get a single issue by ID
   */
  getIssueById: async (id) => {
    const res = await api.get(`/issues/${id}`);
    return res.data;
  },

  /**
   * Create a new issue (multipart form for image upload)
   */
  createIssue: async (formData) => {
    const res = await api.post('/issues', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  /**
   * Get current user's issues
   */
  getMyIssues: async (params = {}) => {
    const res = await api.get('/issues/user/my', { params });
    return res.data;
  },

  /**
   * Get current user's stats
   */
  getMyStats: async () => {
    const res = await api.get('/issues/user/stats');
    return res.data;
  },

  /**
   * Update issue status
   */
  updateStatus: async (id, data) => {
    const res = await api.put(`/issues/${id}/status`, data);
    return res.data;
  },

  /**
   * Add remark to issue
   */
  addRemark: async (id, text) => {
    const res = await api.post(`/issues/${id}/remarks`, { text });
    return res.data;
  },

  /**
   * Toggle upvote on an issue
   */
  upvoteIssue: async (id) => {
    const res = await api.put(`/issues/${id}/upvote`);
    return res.data;
  },

  /**
   * Upload images to existing issue
   */
  uploadImages: async (id, formData) => {
    const res = await api.post(`/issues/${id}/images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  /**
   * Delete an issue
   */
  deleteIssue: async (id) => {
    const res = await api.delete(`/issues/${id}`);
    return res.data;
  },
};

export default issueService;
