import React, { useState } from 'react';
import { createComplaint } from '../../services/complaintService';
import './ComplaintForm.css';

const ComplaintForm = ({ onCancel, onSuccess }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'plumbing',
    priority: 'medium'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const categories = [
    { value: 'plumbing', label: '🚰 Plumbing', description: 'Water leaks, pipe issues, drainage problems' },
    { value: 'electrical', label: '⚡ Electrical', description: 'Power outages, wiring issues, socket problems' },
    { value: 'cleaning', label: '🧹 Cleaning', description: 'Common area cleaning, garbage disposal' },
    { value: 'security', label: '👮 Security', description: 'Security concerns, access issues' },
    { value: 'lift', label: '🛗 Lift', description: 'Lift not working, maintenance required' },
    { value: 'parking', label: '🅿️ Parking', description: 'Parking space issues, vehicle problems' },
    { value: 'other', label: '❓ Other', description: 'Any other issues not listed above' }
  ];

  const priorities = [
    { value: 'low', label: 'Low', description: 'Minor issue, can wait' },
    { value: 'medium', label: 'Medium', description: 'Standard priority' },
    { value: 'high', label: 'High', description: 'Important, needs attention soon' },
    { value: 'urgent', label: 'Urgent', description: 'Critical issue, needs immediate attention' }
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validation
    if (!formData.title.trim()) {
      setError('Please enter a title for your complaint');
      setLoading(false);
      return;
    }

    if (!formData.description.trim()) {
      setError('Please describe your complaint');
      setLoading(false);
      return;
    }

    try {
      await createComplaint(formData);
      onSuccess();
    } catch (error) {
      setError(error.message || 'Failed to create complaint');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="complaint-form-overlay">
      <div className="complaint-form-modal">
        <div className="form-header">
          <h2>🛠️ Raise New Complaint</h2>
          <p>Describe the issue you're facing in detail</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="complaint-form">
          <div className="form-group">
            <label htmlFor="title">Complaint Title *</label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              placeholder="Brief description of the issue"
              maxLength="100"
            />
            <small>Maximum 100 characters</small>
          </div>

          <div className="form-group">
            <label htmlFor="description">Detailed Description *</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              placeholder="Please provide detailed information about the issue, including location, time, and any other relevant details..."
              rows="5"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="category">Category *</label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
                {categories.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
              <small className="category-description">
                {categories.find(cat => cat.value === formData.category)?.description}
              </small>
            </div>

            <div className="form-group">
              <label htmlFor="priority">Priority *</label>
              <select
                id="priority"
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                required
              >
                {priorities.map((priority) => (
                  <option key={priority.value} value={priority.value}>
                    {priority.label}
                  </option>
                ))}
              </select>
              <small className="priority-description">
                {priorities.find(p => p.value === formData.priority)?.description}
              </small>
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={onCancel}
              className="cancel-btn"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="submit-btn"
              disabled={loading}
            >
              {loading ? 'Submitting...' : 'Submit Complaint'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ComplaintForm;