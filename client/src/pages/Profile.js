import React from 'react';
import { useAuth } from '../store/AuthContext';
import Navbar from '../components/Navbar';

const Profile = () => {
  const { user } = useAuth();

  return (
    <div>
      <Navbar />
      <div className="container">
        <div className="profile-card">
          <h1>My Profile</h1>
          <div className="profile-info">
            <div className="profile-avatar">
              {user?.nom?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2>{user?.nom}</h2>
              <p>{user?.email}</p>
              <span className={`badge badge-${user?.role}`}>{user?.role}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;