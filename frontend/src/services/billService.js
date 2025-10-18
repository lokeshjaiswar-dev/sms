import API from './api';

// Get all bills for current user
export const getMyBills = async () => {
  try {
    const response = await API.get('/bills/my-bills');
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Get bill by ID
export const getBillById = async (billId) => {
  try {
    const response = await API.get(`/bills/${billId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Mark bill as paid
export const payBill = async (billId) => {
  try {
    const response = await API.put(`/bills/${billId}/pay`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Get bill statistics
export const getBillStats = async () => {
  try {
    const response = await API.get('/bills/stats/my-stats');
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Admin: Get all bills
export const getAllBills = async (params = {}) => {
  try {
    const response = await API.get('/bills', { params });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Admin: Create bill
export const createBill = async (billData) => {
  try {
    const response = await API.post('/bills', billData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Admin: Generate bulk bills
export const generateBulkBills = async (bulkData) => {
  try {
    const response = await API.post('/bills/generate-bulk', bulkData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Admin: Update bill
export const updateBill = async (billId, billData) => {
  try {
    const response = await API.put(`/bills/${billId}`, billData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Admin: Delete bill
export const deleteBill = async (billId) => {
  try {
    const response = await API.delete(`/bills/${billId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};