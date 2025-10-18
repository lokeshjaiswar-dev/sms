import React, { useState } from 'react';
import { logout } from '../services/authService';
import Bills from './Bills.jsx';
import Complaints from './Complaints.jsx';
import Notices from './Notices.jsx';
import AdminPanel from './AdminPanel.jsx';
import './Dashboard.css';

const Dashboard = ({ user }) => {
  const [activeSection, setActiveSection] = useState('overview');

  const handleLogout = () => {
    logout();
  };

  const renderContent = () => {
    switch (activeSection) {
      case 'bills':
        return <Bills />;
      case 'complaints':
        return <Complaints />;
      case 'notices':
        return <Notices />;
      case 'admin':
        return <AdminPanel />;
      default:
        return (
          <div className="overview">
            <h2>Welcome to Your Dashboard</h2>
            <div className="user-details">
              <p><strong>Email:</strong> {user.email}</p>
              <p><strong>Phone:</strong> {user.phone}</p>
              <p><strong>Flat Number:</strong> {user.flatNumber}</p>
              <p><strong>Role:</strong> <span className="role-badge">{user.role}</span></p>
            </div>
            
            <div className="features-grid">
              <div className="feature-card" onClick={() => setActiveSection('bills')}>
                <h3>💰 Bills & Payments</h3>
                <p>View and pay your maintenance bills</p>
                <button className="feature-btn">View Bills</button>
              </div>

              <div className="feature-card" onClick={() => setActiveSection('complaints')}>
                <h3>🛠️ Complaints</h3>
                <p>Raise and track maintenance complaints</p>
                <button className="feature-btn">Raise Complaint</button>
              </div>

              <div className="feature-card" onClick={() => setActiveSection('notices')}>
                <h3>📢 Notices</h3>
                <p>View society notices and announcements</p>
                <button className="feature-btn">View Notices</button>
              </div>

              {user.role === 'admin' && (
                <div className="feature-card admin-card" onClick={() => setActiveSection('admin')}>
                  <h3>👨‍💼 Admin Panel</h3>
                  <p>Manage society operations</p>
                  <button className="feature-btn">Admin Dashboard</button>
                </div>
              )}
            </div>
          </div>
        );
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>🏠 Society Management System</h1>
          <div className="user-info">
            <span>Welcome, {user.name} ({user.role})</span>
            <div className="header-actions">
              {activeSection !== 'overview' && (
                <button 
                  onClick={() => setActiveSection('overview')}
                  className="back-btn"
                >
                  ← Back to Dashboard
                </button>
              )}
              <button onClick={handleLogout} className="logout-btn">
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        {renderContent()}
      </main>
    </div>
  );
};

export default Dashboard;