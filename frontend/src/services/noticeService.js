import API from './api';

// Get all active notices for residents
export const getNotices = async (params = {}) => {
  try {
    const response = await API.get('/notices', { params });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Get notice by ID
export const getNoticeById = async (noticeId) => {
  try {
    const response = await API.get(`/notices/${noticeId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Admin: Get all notices (including inactive)
export const getAllNotices = async (params = {}) => {
  try {
    const response = await API.get('/notices/admin/all', { params });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Admin: Create notice
export const createNotice = async (noticeData) => {
  try {
    const response = await API.post('/notices', noticeData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Admin: Update notice
export const updateNotice = async (noticeId, noticeData) => {
  try {
    const response = await API.put(`/notices/${noticeId}`, noticeData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Admin: Delete notice
export const deleteNotice = async (noticeId) => {
  try {
    const response = await API.delete(`/notices/${noticeId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Admin: Get notice statistics
export const getNoticeStats = async () => {
  try {
    const response = await API.get('/notices/stats/admin-stats');
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};