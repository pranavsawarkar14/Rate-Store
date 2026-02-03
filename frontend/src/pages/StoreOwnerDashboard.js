import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

const StoreOwnerDashboard = () => {
  const { user } = useAuth();
  const [store, setStore] = useState(null);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordData, setPasswordData] = useState({
    newPassword: ''
  });
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    fetchMyStore();
  }, []);

  const fetchMyStore = async () => {
    try {
      const response = await axios.get('/api/stores/my-store');
      setStore(response.data);
    } catch (error) {
      console.error('Error fetching store:', error);
    }
  };

  const validatePassword = (password) => {
    if (password.length < 8 || password.length > 16) {
      return 'Password must be between 8 and 16 characters';
    }
    if (!/(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>])/.test(password)) {
      return 'Password must contain at least one uppercase letter and one special character';
    }
    return '';
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    
    const error = validatePassword(passwordData.newPassword);
    if (error) {
      setPasswordError(error);
      return;
    }

    try {
      await axios.patch('/api/users/password', passwordData);
      setShowPasswordForm(false);
      setPasswordData({ newPassword: '' });
      setPasswordError('');
      alert('Password updated successfully!');
    } catch (error) {
      setPasswordError(error.response?.data?.message || 'Error updating password');
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push('★');
    }
    if (hasHalfStar) {
      stars.push('☆');
    }
    while (stars.length < 5) {
      stars.push('☆');
    }

    return <span className="rating-stars">{stars.join('')}</span>;
  };

  if (!store) {
    return (
      <div className="card">
        <h2>Store Owner Dashboard</h2>
        <p>No store found for your account. Please contact an administrator.</p>
      </div>
    );
  }

  const averageRating = store.ratings.length > 0 
    ? store.ratings.reduce((sum, rating) => sum + rating.rating, 0) / store.ratings.length
    : 0;

  return (
    <div>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2>Welcome, {user.name}!</h2>
          <button 
            className="btn btn-secondary"
            onClick={() => setShowPasswordForm(!showPasswordForm)}
          >
            {showPasswordForm ? 'Cancel' : 'Change Password'}
          </button>
        </div>

        {showPasswordForm && (
          <div className="card" style={{ marginBottom: '20px', backgroundColor: '#f8f9fa' }}>
            <h3>Change Password</h3>
            {passwordError && (
              <div className="error" style={{ marginBottom: '16px' }}>
                {passwordError}
              </div>
            )}
            <form onSubmit={handlePasswordUpdate}>
              <div className="form-group">
                <label>New Password</label>
                <input
                  type="password"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({newPassword: e.target.value})}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary">Update Password</button>
            </form>
          </div>
        )}

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-number">{averageRating.toFixed(1)}</div>
            <div className="stat-label">Average Rating</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{store.ratings.length}</div>
            <div className="stat-label">Total Ratings</div>
          </div>
        </div>

        <div style={{ marginBottom: '30px' }}>
          <h3>Your Store Information</h3>
          <div className="card" style={{ backgroundColor: '#f8f9fa' }}>
            <h4>{store.name}</h4>
            <p style={{ color: '#666', margin: '8px 0' }}>
              <strong>Email:</strong> {store.email}
            </p>
            <p style={{ color: '#666', margin: '8px 0' }}>
              <strong>Address:</strong> {store.address}
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '12px' }}>
              <strong>Overall Rating:</strong>
              {renderStars(averageRating)}
              <span>({averageRating.toFixed(1)}) from {store.ratings.length} ratings</span>
            </div>
          </div>
        </div>

        <h3>Customer Ratings</h3>
        {store.ratings.length > 0 ? (
          <table className="table">
            <thead>
              <tr>
                <th>Customer Name</th>
                <th>Customer Email</th>
                <th>Rating</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {store.ratings.map(rating => (
                <tr key={rating.id}>
                  <td>{rating.user.name}</td>
                  <td>{rating.user.email}</td>
                  <td>
                    {renderStars(rating.rating)} ({rating.rating})
                  </td>
                  <td>{new Date(rating.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p style={{ textAlign: 'center', color: '#666', marginTop: '40px' }}>
            No ratings received yet.
          </p>
        )}
      </div>
    </div>
  );
};

export default StoreOwnerDashboard;