import React, { useState, useEffect } from 'react';
import { getNotices } from '../services/noticeService';
import './Notices.css';

const Notices = () => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedNotice, setSelectedNotice] = useState(null);

  useEffect(() => {
    fetchNotices();
  }, [filter]);

  const fetchNotices = async () => {
    try {
      const params = {};
      if (filter !== 'all') {
        if (filter === 'important') {
          params.important = 'true';
        } else {
          params.category = filter;
        }
      }

      const response = await getNotices(params);
      setNotices(response.notices);
    } catch (error) {
      console.error('Error fetching notices:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getCategoryIcon = (category) => {
    const icons = {
      general: '📢',
      maintenance: '🛠️',
      event: '🎉',
      emergency: '🚨',
      payment: '💰'
    };
    return icons[category] || icons.general;
  };

  const getPriorityBadge = (priority, important) => {
    if (important) {
      return <span className="priority-badge important">⭐ Important</span>;
    }

    const priorityConfig = {
      low: { class: 'priority-low', text: 'Low' },
      medium: { class: 'priority-medium', text: 'Medium' },
      high: { class: 'priority-high', text: 'High' }
    };
    
    const config = priorityConfig[priority] || priorityConfig.medium;
    return <span className={`priority-badge ${config.class}`}>{config.text}</span>;
  };

  const categories = [
    { value: 'all', label: 'All Notices' },
    { value: 'important', label: '⭐ Important' },
    { value: 'general', label: '📢 General' },
    { value: 'maintenance', label: '🛠️ Maintenance' },
    { value: 'event', label: '🎉 Events' },
    { value: 'emergency', label: '🚨 Emergency' },
    { value: 'payment', label: '💰 Payments' }
  ];

  if (loading) {
    return <div className="loading">Loading notices...</div>;
  }

  if (selectedNotice) {
    return (
      <div className="notice-detail">
        <button 
          onClick={() => setSelectedNotice(null)}
          className="back-button"
        >
          ← Back to Notices
        </button>
        
        <div className="notice-detail-card">
          <div className="notice-detail-header">
            <span className="category-icon">
              {getCategoryIcon(selectedNotice.category)}
            </span>
            <div>
              <h1>{selectedNotice.title}</h1>
              <div className="notice-meta">
                {getPriorityBadge(selectedNotice.priority, selectedNotice.important)}
                <span className="notice-category">{selectedNotice.category}</span>
                <span className="notice-date">
                  Posted on {formatDate(selectedNotice.createdAt)}
                </span>
                <span className="notice-expiry">
                  Valid until {formatDate(selectedNotice.expiryDate)}
                </span>
              </div>
            </div>
          </div>
          
          <div className="notice-content">
            {selectedNotice.content.split('\n').map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
          
          <div className="notice-footer">
            <p>Posted by: <strong>{selectedNotice.createdByName}</strong></p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="notices-page">
      <div className="notices-header">
        <h1>📢 Society Notices</h1>
        <p>Stay updated with the latest announcements</p>
      </div>

      <div className="filters">
        {categories.map(category => (
          <button
            key={category.value}
            className={`filter-btn ${filter === category.value ? 'active' : ''}`}
            onClick={() => setFilter(category.value)}
          >
            {category.label}
          </button>
        ))}
      </div>

      <div className="notices-list">
        {notices.length === 0 ? (
          <div className="no-notices">
            <h3>No notices found</h3>
            <p>There are no notices to display at the moment.</p>
          </div>
        ) : (
          notices.map((notice) => (
            <div 
              key={notice._id} 
              className={`notice-card ${notice.important ? 'important' : ''}`}
              onClick={() => setSelectedNotice(notice)}
            >
              <div className="notice-card-header">
                <div className="notice-title-section">
                  <span className="category-icon">
                    {getCategoryIcon(notice.category)}
                  </span>
                  <h3>{notice.title}</h3>
                  {notice.important && <span className="important-indicator">⭐</span>}
                </div>
                {getPriorityBadge(notice.priority, notice.important)}
              </div>

              <p className="notice-preview">
                {notice.content.length > 150 
                  ? `${notice.content.substring(0, 150)}...` 
                  : notice.content
                }
              </p>

              <div className="notice-card-footer">
                <span className="notice-category">{notice.category}</span>
                <span className="notice-date">{formatDate(notice.createdAt)}</span>
                <span className="read-more">Click to read more →</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Notices;