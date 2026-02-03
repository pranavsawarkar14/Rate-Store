import React, { useState, useEffect } from 'react';
import axios from 'axios';
import UserManagement from '../components/UserManagement';
import StoreManagement from '../components/StoreManagement';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalStores: 0,
    totalRatings: 0
  });
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [usersRes, storesRes, ratingsRes] = await Promise.all([
        axios.get('/api/users/stats'),
        axios.get('/api/stores/stats'),
        axios.get('/api/ratings/stats')
      ]);

      setStats({
        totalUsers: usersRes.data.totalUsers,
        totalStores: storesRes.data.totalStores,
        totalRatings: ratingsRes.data.totalRatings
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'users':
        return <UserManagement />;
      case 'stores':
        return <StoreManagement />;
      default:
        return (
          <div>
            <h2>Dashboard Overview</h2>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-number">{stats.totalUsers}</div>
                <div className="stat-label">Total Users</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{stats.totalStores}</div>
                <div className="stat-label">Total Stores</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{stats.totalRatings}</div>
                <div className="stat-label">Total Ratings</div>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div>
      <div className="card">
        <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
          <button
            className={`btn ${activeTab === 'dashboard' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('dashboard')}
          >
            Dashboard
          </button>
          <button
            className={`btn ${activeTab === 'users' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('users')}
          >
            Users
          </button>
          <button
            className={`btn ${activeTab === 'stores' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('stores')}
          >
            Stores
          </button>
        </div>
        
        {renderContent()}
      </div>
    </div>
  );
};

export default AdminDashboard;