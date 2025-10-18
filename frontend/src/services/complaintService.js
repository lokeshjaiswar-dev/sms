import API from './api';

// Get all complaints for current user
export const getMyComplaints = async () => {
  try {
    const response = await API.get('/complaints/my-complaints');
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Get complaint by ID
export const getComplaintById = async (complaintId) => {
  try {
    const response = await API.get(`/complaints/${complaintId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Create new complaint
export const createComplaint = async (complaintData) => {
  try {
    const response = await API.post('/complaints', complaintData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Get complaint statistics for resident
export const getComplaintStats = async () => {
  try {
    const response = await API.get('/complaints/stats/my-stats');
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Admin: Get all complaints
export const getAllComplaints = async (params = {}) => {
  try {
    const response = await API.get('/complaints', { params });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Admin: Update complaint
export const updateComplaint = async (complaintId, complaintData) => {
  try {
    const response = await API.put(`/complaints/${complaintId}`, complaintData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Admin: Get complaint statistics
export const getAdminComplaintStats = async () => {
  try {
    const response = await API.get('/complaints/stats/admin-stats');
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Admin: Delete complaint
export const deleteComplaint = async (complaintId) => {
  try {
    const response = await API.delete(`/complaints/${complaintId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};