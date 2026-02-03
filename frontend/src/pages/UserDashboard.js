import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

const UserDashboard = () => {
  const { user } = useAuth();
  const [stores, setStores] = useState([]);
  const [userRatings, setUserRatings] = useState({});
  const [filters, setFilters] = useState({
    name: '',
    address: ''
  });
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordData, setPasswordData] = useState({
    newPassword: ''
  });
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    fetchStores();
  }, [filters]);

  const fetchStores = async () => {
    try {
      const response = await axios.get('/api/stores', { params: filters });
      setStores(response.data);
      
      // Fetch user ratings for each store
      const ratings = {};
      for (const store of response.data) {
        try {
          const ratingResponse = await axios.get(`/api/ratings/store/${store.id}/user`);
          if (ratingResponse.data) {
            ratings[store.id] = ratingResponse.data.rating;
          }
        } catch (error) {
          // User hasn't rated this store yet
        }
      }
      setUserRatings(ratings);
    } catch (error) {
      console.error('Error fetching stores:', error);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  const handleRating = async (storeId, rating) => {
    try {
      await axios.post('/api/ratings', {
        storeId,
        rating
      });
      
      setUserRatings({
        ...userRatings,
        [storeId]: rating
      });
      
      // Refresh stores to update average ratings
      fetchStores();
    } catch (error) {
      console.error('Error submitting rating:', error);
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

  const renderRatingButtons = (storeId) => {
    return (
      <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
        {[1, 2, 3, 4, 5].map(rating => (
          <button
            key={rating}
            onClick={() => handleRating(storeId, rating)}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '20px',
              cursor: 'pointer',
              color: userRatings[storeId] >= rating ? '#ffc107' : '#ddd'
            }}
          >
            ★
          </button>
        ))}
        {userRatings[storeId] && (
          <span style={{ marginLeft: '8px', fontSize: '14px' }}>
            Your rating: {userRatings[storeId]}
          </span>
        )}
      </div>
    );
  };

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

        <h3>Browse Stores</h3>
        
        <div className="filters">
          <input
            type="text"
            name="name"
            placeholder="Search by store name"
            value={filters.name}
            onChange={handleFilterChange}
          />
          <input
            type="text"
            name="address"
            placeholder="Search by address"
            value={filters.address}
            onChange={handleFilterChange}
          />
        </div>

        <div style={{ display: 'grid', gap: '16px', marginTop: '20px' }}>
          {stores.map(store => (
            <div key={store.id} className="card" style={{ backgroundColor: '#f8f9fa' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '20px', alignItems: 'center' }}>
                <div>
                  <h4>{store.name}</h4>
                  <p style={{ color: '#666', margin: '4px 0' }}>{store.address}</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {renderStars(store.averageRating)}
                    <span>({store.averageRating.toFixed(1)}) - {store.totalRatings} ratings</span>
                  </div>
                </div>
                <div>
                  <div style={{ marginBottom: '8px', fontSize: '14px', fontWeight: '500' }}>
                    Rate this store:
                  </div>
                  {renderRatingButtons(store.id)}
                </div>
              </div>
            </div>
          ))}
        </div>

        {stores.length === 0 && (
          <p style={{ textAlign: 'center', color: '#666', marginTop: '40px' }}>
            No stores found matching your search criteria.
          </p>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;