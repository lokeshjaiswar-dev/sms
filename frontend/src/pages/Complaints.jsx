import React, { useState, useEffect } from 'react';
import { getMyComplaints, getComplaintStats } from '../services/complaintService';
import ComplaintForm from '../components/complaints/ComplaintForm';
import './Complaints.css';

const Complaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchComplaints();
    fetchStats();
  }, []);

  const fetchComplaints = async () => {
    try {
      const response = await getMyComplaints();
      setComplaints(response.complaints);
    } catch (error) {
      console.error('Error fetching complaints:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await getComplaintStats();
      setStats(response.stats);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleComplaintCreated = () => {
    setShowForm(false);
    fetchComplaints();
    fetchStats();
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      open: { class: 'status-open', text: 'Open', icon: '🔴' },
      'in-progress': { class: 'status-progress', text: 'In Progress', icon: '🟡' },
      resolved: { class: 'status-resolved', text: 'Resolved', icon: '🟢' },
      closed: { class: 'status-closed', text: 'Closed', icon: '⚫' }
    };
    
    const config = statusConfig[status] || statusConfig.open;
    return (
      <span className={`status-badge ${config.class}`}>
        {config.icon} {config.text}
      </span>
    );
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

  const getCategoryIcon = (category) => {
    const icons = {
      plumbing: '🚰',
      electrical: '⚡',
      cleaning: '🧹',
      security: '👮',
      lift: '🛗',
      parking: '🅿️',
      other: '❓'
    };
    return icons[category] || icons.other;
  };

  if (loading) {
    return <div className="loading">Loading complaints...</div>;
  }

  return (
    <div className="complaints-page">
      <div className="complaints-header">
        <div className="header-top">
          <h1>🛠️ My Complaints</h1>
          <button 
            onClick={() => setShowForm(true)}
            className="raise-complaint-btn"
          >
            + Raise New Complaint
          </button>
        </div>

        {stats && (
          <div className="stats-cards">
            <div className="stat-card">
              <h3>Total Complaints</h3>
              <p className="stat-number">{stats.totalComplaints}</p>
            </div>
            <div className="stat-card">
              <h3>Open</h3>
              <p className="stat-number open">{stats.openComplaints}</p>
            </div>
            <div className="stat-card">
              <h3>In Progress</h3>
              <p className="stat-number progress">{stats.inProgressComplaints}</p>
            </div>
            <div className="stat-card">
              <h3>Resolved</h3>
              <p className="stat-number resolved">{stats.resolvedComplaints}</p>
            </div>
          </div>
        )}
      </div>

      {showForm && (
        <ComplaintForm 
          onCancel={() => setShowForm(false)}
          onSuccess={handleComplaintCreated}
        />
      )}

      <div className="complaints-list">
        {complaints.length === 0 ? (
          <div className="no-complaints">
            <h3>No complaints found</h3>
            <p>You haven't raised any complaints yet.</p>
            <button 
              onClick={() => setShowForm(true)}
              className="cta-button"
            >
              Raise Your First Complaint
            </button>
          </div>
        ) : (
          complaints.map((complaint) => (
            <div key={complaint._id} className="complaint-card">
              <div className="complaint-header">
                <div className="complaint-title-section">
                  <span className="category-icon">
                    {getCategoryIcon(complaint.category)}
                  </span>
                  <h3 className="complaint-title">{complaint.title}</h3>
                </div>
                <div className="complaint-meta">
                  {getStatusBadge(complaint.status)}
                  {getPriorityBadge(complaint.priority)}
                </div>
              </div>

              <div className="complaint-body">
                <p className="complaint-description">{complaint.description}</p>
                
                <div className="complaint-details">
                  <div className="detail-item">
                    <span className="label">Category:</span>
                    <span className="value">{complaint.category}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Raised On:</span>
                    <span className="value">{formatDate(complaint.createdAt)}</span>
                  </div>
                  {complaint.assignedTo && (
                    <div className="detail-item">
                      <span className="label">Assigned To:</span>
                      <span className="value">{complaint.assignedTo}</span>
                    </div>
                  )}
                  {complaint.resolutionNotes && (
                    <div className="detail-item">
                      <span className="label">Resolution Notes:</span>
                      <span className="value">{complaint.resolutionNotes}</span>
                    </div>
                  )}
                  {complaint.resolvedAt && (
                    <div className="detail-item">
                      <span className="label">Resolved On:</span>
                      <span className="value">{formatDate(complaint.resolvedAt)}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Complaints;