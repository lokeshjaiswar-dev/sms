import React, { useState, useEffect } from 'react';
import { generateBulkBills, createBill } from '../services/billService';
import { getAllComplaints, updateComplaint, getAdminComplaintStats } from '../services/complaintService';
import { getAllNotices, createNotice, updateNotice, deleteNotice, getNoticeStats } from '../services/noticeService';
import './AdminPanel.css';

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('complaints');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [complaints, setComplaints] = useState([]);
  const [complaintStats, setComplaintStats] = useState(null);
  const [notices, setNotices] = useState([]);
  const [noticeStats, setNoticeStats] = useState(null);
  const [showNoticeForm, setShowNoticeForm] = useState(false);
  const [editingNotice, setEditingNotice] = useState(null);

  // Bill forms state
  const [bulkForm, setBulkForm] = useState({
    type: 'maintenance',
    amount: '',
    dueDate: '',
    description: '',
    month: ''
  });

  const [singleForm, setSingleForm] = useState({
    residentId: '',
    type: 'maintenance',
    amount: '',
    dueDate: '',
    description: '',
    month: ''
  });

  // Notice form state
  const [noticeForm, setNoticeForm] = useState({
    title: '',
    content: '',
    category: 'general',
    priority: 'medium',
    expiryDate: '',
    important: false
  });

  useEffect(() => {
    if (activeTab === 'complaints') {
      fetchComplaints();
      fetchComplaintStats();
    } else if (activeTab === 'notices') {
      fetchNotices();
      fetchNoticeStats();
    }
  }, [activeTab]);

  const fetchComplaints = async () => {
    try {
      const response = await getAllComplaints();
      setComplaints(response.complaints);
    } catch (error) {
      console.error('Error fetching complaints:', error);
    }
  };

  const fetchComplaintStats = async () => {
    try {
      const response = await getAdminComplaintStats();
      setComplaintStats(response.stats);
    } catch (error) {
      console.error('Error fetching complaint stats:', error);
    }
  };

  const fetchNotices = async () => {
    try {
      const response = await getAllNotices();
      setNotices(response.notices);
    } catch (error) {
      console.error('Error fetching notices:', error);
    }
  };

  const fetchNoticeStats = async () => {
    try {
      const response = await getNoticeStats();
      setNoticeStats(response.stats);
    } catch (error) {
      console.error('Error fetching notice stats:', error);
    }
  };

  const handleUpdateComplaint = async (complaintId, updateData) => {
    try {
      await updateComplaint(complaintId, updateData);
      setMessage('✅ Complaint updated successfully');
      fetchComplaints();
      fetchComplaintStats();
    } catch (error) {
      setMessage(`❌ ${error.message || 'Error updating complaint'}`);
    }
  };

  // Bill functions
  const handleBulkSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const response = await generateBulkBills(bulkForm);
      setMessage(`✅ ${response.message}`);
      setBulkForm({
        type: 'maintenance',
        amount: '',
        dueDate: '',
        description: '',
        month: ''
      });
    } catch (error) {
      setMessage(`❌ ${error.message || 'Error generating bills'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSingleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const response = await createBill(singleForm);
      setMessage(`✅ ${response.message}`);
      setSingleForm({
        residentId: '',
        type: 'maintenance',
        amount: '',
        dueDate: '',
        description: '',
        month: ''
      });
    } catch (error) {
      setMessage(`❌ ${error.message || 'Error creating bill'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleBulkChange = (e) => {
    setBulkForm({
      ...bulkForm,
      [e.target.name]: e.target.value
    });
  };

  const handleSingleChange = (e) => {
    setSingleForm({
      ...singleForm,
      [e.target.name]: e.target.value
    });
  };

  // Notice functions
  const handleNoticeFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setNoticeForm({
      ...noticeForm,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleCreateNotice = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      if (editingNotice) {
        await updateNotice(editingNotice._id, noticeForm);
        setMessage('✅ Notice updated successfully');
      } else {
        await createNotice(noticeForm);
        setMessage('✅ Notice created successfully');
      }
      setShowNoticeForm(false);
      setEditingNotice(null);
      setNoticeForm({
        title: '',
        content: '',
        category: 'general',
        priority: 'medium',
        expiryDate: '',
        important: false
      });
      fetchNotices();
      fetchNoticeStats();
    } catch (error) {
      setMessage(`❌ ${error.message || 'Error creating notice'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateNoticeStatus = async (noticeId, updateData) => {
    try {
      await updateNotice(noticeId, updateData);
      setMessage('✅ Notice updated successfully');
      fetchNotices();
      fetchNoticeStats();
    } catch (error) {
      setMessage(`❌ ${error.message || 'Error updating notice'}`);
    }
  };

  const handleDeleteNotice = async (noticeId) => {
    if (window.confirm('Are you sure you want to delete this notice?')) {
      try {
        await deleteNotice(noticeId);
        setMessage('✅ Notice deleted successfully');
        fetchNotices();
        fetchNoticeStats();
      } catch (error) {
        setMessage(`❌ ${error.message || 'Error deleting notice'}`);
      }
    }
  };

  const handleEditNotice = (notice) => {
    setEditingNotice(notice);
    setNoticeForm({
      title: notice.title,
      content: notice.content,
      category: notice.category,
      priority: notice.priority,
      expiryDate: notice.expiryDate.split('T')[0],
      important: notice.important
    });
    setShowNoticeForm(true);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN');
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      open: { class: 'status-open', text: 'Open' },
      'in-progress': { class: 'status-progress', text: 'In Progress' },
      resolved: { class: 'status-resolved', text: 'Resolved' },
      closed: { class: 'status-closed', text: 'Closed' }
    };
    
    const config = statusConfig[status] || statusConfig.open;
    return <span className={`status-badge ${config.class}`}>{config.text}</span>;
  };

  const getPriorityBadge = (priority) => {
    const priorityConfig = {
      low: { class: 'priority-low', text: 'Low' },
      medium: { class: 'priority-medium', text: 'Medium' },
      high: { class: 'priority-high', text: 'High' },
      urgent: { class: 'priority-urgent', text: 'Urgent' }
    };
    
    const config = priorityConfig[priority] || priorityConfig.medium;
    return <span className={`priority-badge ${config.class}`}>{config.text}</span>;
  };

  return (
    <div className="admin-panel">
      <h1>👨‍💼 Admin Panel</h1>
      
      <div className="tabs">
        <button 
          className={activeTab === 'complaints' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('complaints')}
        >
          Manage Complaints
        </button>
        <button 
          className={activeTab === 'notices' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('notices')}
        >
          Manage Notices
        </button>
        <button 
          className={activeTab === 'bulk' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('bulk')}
        >
          Generate Bills
        </button>
        <button 
          className={activeTab === 'single' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('single')}
        >
          Create Single Bill
        </button>
      </div>

      {message && (
        <div className={`message ${message.includes('✅') ? 'success' : 'error'}`}>
          {message}
        </div>
      )}

      {activeTab === 'complaints' && (
        <div className="complaints-management">
          <h3>Complaint Management</h3>
          {complaintStats && (
            <div className="admin-stats">
              <p>
                📊 Total: {complaintStats.totalComplaints} | 
                🔴 Open: {complaintStats.openComplaints} | 
                🟡 In Progress: {complaintStats.inProgressComplaints} | 
                🟢 Resolved: {complaintStats.resolvedComplaints}
              </p>
            </div>
          )}
          
          <div className="complaints-list-admin">
            {complaints.length === 0 ? (
              <div className="no-complaints">
                <p>No complaints found.</p>
              </div>
            ) : (
              complaints.map(complaint => (
                <div key={complaint._id} className="complaint-item-admin">
                  <div className="complaint-header-admin">
                    <h4>{complaint.title}</h4>
                    <div className="complaint-meta-admin">
                      {getStatusBadge(complaint.status)}
                      {getPriorityBadge(complaint.priority)}
                    </div>
                  </div>
                  
                  <p className="complaint-description-admin">{complaint.description}</p>
                  
                  <div className="complaint-details-admin">
                    <p><strong>From:</strong> {complaint.residentName} ({complaint.residentFlat})</p>
                    <p><strong>Category:</strong> {complaint.category}</p>
                    <p><strong>Raised:</strong> {formatDate(complaint.createdAt)}</p>
                    {complaint.assignedTo && <p><strong>Assigned To:</strong> {complaint.assignedTo}</p>}
                  </div>

                  <div className="complaint-actions-admin">
                    {complaint.status === 'open' && (
                      <button 
                        onClick={() => handleUpdateComplaint(complaint._id, { status: 'in-progress', assignedTo: 'Maintenance Team' })}
                        className="action-btn progress-btn"
                      >
                        Mark In Progress
                      </button>
                    )}
                    {complaint.status === 'in-progress' && (
                      <button 
                        onClick={() => handleUpdateComplaint(complaint._id, { status: 'resolved', resolutionNotes: 'Issue resolved by maintenance team' })}
                        className="action-btn resolve-btn"
                      >
                        Mark Resolved
                      </button>
                    )}
                    {(complaint.status === 'open' || complaint.status === 'in-progress') && (
                      <button 
                        onClick={() => handleUpdateComplaint(complaint._id, { status: 'closed' })}
                        className="action-btn close-btn"
                      >
                        Close
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'notices' && (
        <div className="notices-management">
          <div className="section-header">
            <h3>Notice Management</h3>
            <button 
              onClick={() => setShowNoticeForm(true)}
              className="create-notice-btn"
            >
              + Create New Notice
            </button>
          </div>

          {noticeStats && (
            <div className="admin-stats">
              <p>
                📊 Total: {noticeStats.totalNotices} | 
                ✅ Active: {noticeStats.activeNotices} | 
                ⏰ Expired: {noticeStats.expiredNotices} | 
                ⭐ Important: {noticeStats.importantNotices}
              </p>
            </div>
          )}

          {showNoticeForm && (
            <div className="notice-form-overlay">
              <div className="notice-form-modal">
                <div className="form-header">
                  <h3>{editingNotice ? 'Edit Notice' : 'Create New Notice'}</h3>
                  <button 
                    onClick={() => {
                      setShowNoticeForm(false);
                      setEditingNotice(null);
                      setNoticeForm({
                        title: '',
                        content: '',
                        category: 'general',
                        priority: 'medium',
                        expiryDate: '',
                        important: false
                      });
                    }}
                    className="close-btn"
                  >
                    ×
                  </button>
                </div>

                <form onSubmit={handleCreateNotice} className="notice-form">
                  <div className="form-group">
                    <label>Title *</label>
                    <input
                      type="text"
                      name="title"
                      value={noticeForm.title}
                      onChange={handleNoticeFormChange}
                      required
                      placeholder="Enter notice title"
                    />
                  </div>

                  <div className="form-group">
                    <label>Content *</label>
                    <textarea
                      name="content"
                      value={noticeForm.content}
                      onChange={handleNoticeFormChange}
                      required
                      rows="6"
                      placeholder="Enter notice content..."
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Category</label>
                      <select name="category" value={noticeForm.category} onChange={handleNoticeFormChange}>
                        <option value="general">📢 General</option>
                        <option value="maintenance">🛠️ Maintenance</option>
                        <option value="event">🎉 Event</option>
                        <option value="emergency">🚨 Emergency</option>
                        <option value="payment">💰 Payment</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label>Priority</label>
                      <select name="priority" value={noticeForm.priority} onChange={handleNoticeFormChange}>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Expiry Date *</label>
                      <input
                        type="date"
                        name="expiryDate"
                        value={noticeForm.expiryDate}
                        onChange={handleNoticeFormChange}
                        required
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>

                    <div className="form-group checkbox-group">
                      <label>
                        <input
                          type="checkbox"
                          name="important"
                          checked={noticeForm.important}
                          onChange={handleNoticeFormChange}
                        />
                        Mark as Important
                      </label>
                    </div>
                  </div>

                  <div className="form-actions">
                    <button
                      type="button"
                      onClick={() => {
                        setShowNoticeForm(false);
                        setEditingNotice(null);
                        setNoticeForm({
                          title: '',
                          content: '',
                          category: 'general',
                          priority: 'medium',
                          expiryDate: '',
                          important: false
                        });
                      }}
                      className="cancel-btn"
                    >
                      Cancel
                    </button>
                    <button type="submit" disabled={loading} className="submit-btn">
                      {loading ? 'Saving...' : (editingNotice ? 'Update Notice' : 'Create Notice')}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <div className="notices-list-admin">
            {notices.length === 0 ? (
              <div className="no-notices">
                <p>No notices found. Create your first notice!</p>
              </div>
            ) : (
              notices.map(notice => (
                <div key={notice._id} className={`notice-item-admin ${notice.important ? 'important' : ''}`}>
                  <div className="notice-header-admin">
                    <div>
                      <h4>{notice.title}</h4>
                      <div className="notice-meta-admin">
                        <span className={`status-badge ${notice.isActive ? 'active' : 'inactive'}`}>
                          {notice.isActive ? 'Active' : 'Inactive'}
                        </span>
                        <span className="notice-category-admin">{notice.category}</span>
                        <span className="notice-priority-admin">{notice.priority}</span>
                        {notice.important && <span className="important-badge">⭐ Important</span>}
                      </div>
                    </div>
                    <div className="notice-actions-admin">
                      <button 
                        onClick={() => handleEditNotice(notice)}
                        className="action-btn edit-btn"
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleUpdateNoticeStatus(notice._id, { isActive: !notice.isActive })}
                        className={`action-btn ${notice.isActive ? 'deactivate-btn' : 'activate-btn'}`}
                      >
                        {notice.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button 
                        onClick={() => handleDeleteNotice(notice._id)}
                        className="action-btn delete-btn"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  
                  <p className="notice-content-preview">{notice.content}</p>
                  
                  <div className="notice-footer-admin">
                    <span>Created: {formatDate(notice.createdAt)}</span>
                    <span>Expires: {formatDate(notice.expiryDate)}</span>
                    <span>By: {notice.createdByName}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'bulk' && (
        <form onSubmit={handleBulkSubmit} className="admin-form">
          <h3>Generate Bills for All Residents</h3>
          
          <div className="form-row">
            <div className="form-group">
              <label>Bill Type</label>
              <select name="type" value={bulkForm.type} onChange={handleBulkChange} required>
                <option value="maintenance">Maintenance</option>
                <option value="water">Water</option>
                <option value="electricity">Electricity</option>
                <option value="parking">Parking</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Amount (₹)</label>
              <input
                type="number"
                name="amount"
                value={bulkForm.amount}
                onChange={handleBulkChange}
                required
                placeholder="Enter amount"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Due Date</label>
              <input
                type="date"
                name="dueDate"
                value={bulkForm.dueDate}
                onChange={handleBulkChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Month</label>
              <input
                type="month"
                name="month"
                value={bulkForm.month}
                onChange={handleBulkChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Description</label>
            <input
              type="text"
              name="description"
              value={bulkForm.description}
              onChange={handleBulkChange}
              placeholder="Bill description"
            />
          </div>

          <button type="submit" disabled={loading} className="submit-btn">
            {loading ? 'Generating Bills...' : 'Generate Bills for All Residents'}
          </button>
        </form>
      )}

      {activeTab === 'single' && (
        <form onSubmit={handleSingleSubmit} className="admin-form">
          <h3>Create Bill for Specific Resident</h3>
          
          <div className="form-group">
            <label>Resident ID</label>
            <input
              type="text"
              name="residentId"
              value={singleForm.residentId}
              onChange={handleSingleChange}
              required
              placeholder="Enter resident's user ID"
            />
            <small>You can get this from the database or user list</small>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Bill Type</label>
              <select name="type" value={singleForm.type} onChange={handleSingleChange} required>
                <option value="maintenance">Maintenance</option>
                <option value="water">Water</option>
                <option value="electricity">Electricity</option>
                <option value="parking">Parking</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Amount (₹)</label>
              <input
                type="number"
                name="amount"
                value={singleForm.amount}
                onChange={handleSingleChange}
                required
                placeholder="Enter amount"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Due Date</label>
              <input
                type="date"
                name="dueDate"
                value={singleForm.dueDate}
                onChange={handleSingleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Month</label>
              <input
                type="month"
                name="month"
                value={singleForm.month}
                onChange={handleSingleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Description</label>
            <input
              type="text"
              name="description"
              value={singleForm.description}
              onChange={handleSingleChange}
              placeholder="Bill description"
            />
          </div>

          <button type="submit" disabled={loading} className="submit-btn">
            {loading ? 'Creating Bill...' : 'Create Bill'}
          </button>
        </form>
      )}
    </div>
  );
};

export default AdminPanel;