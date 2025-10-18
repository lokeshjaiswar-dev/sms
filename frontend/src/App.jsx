import React, { useState, useEffect } from 'react';
import { isAuthenticated, getStoredUser } from './services/authService';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import Dashboard from './pages/Dashboard.jsx';
import './App.css';

function App() {
  const [currentView, setCurrentView] = useState('login');
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Check if user is already logged in
    if (isAuthenticated()) {
      const storedUser = getStoredUser();
      setUser(storedUser);
      setCurrentView('dashboard');
    }
  }, []);

  const handleSwitchToRegister = () => {
    setCurrentView('register');
  };

  const handleSwitchToLogin = () => {
    setCurrentView('login');
  };

  // Show loading while checking authentication
  if (currentView === 'login' && isAuthenticated()) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="app">
      {currentView === 'login' && !user && (
        <Login onSwitchToRegister={handleSwitchToRegister} />
      )}
      
      {currentView === 'register' && !user && (
        <Register onSwitchToLogin={handleSwitchToLogin} />
      )}
      
      {currentView === 'dashboard' && user && (
        <Dashboard user={user} />
      )}
    </div>
  );
}

export default App;