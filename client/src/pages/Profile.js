import React, { useState } from 'react';
import { useAuth } from '../store/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser, faEnvelope, faBriefcase, faCalendarAlt } from '@fortawesome/free-solid-svg-icons';
import { toast } from 'react-toastify';

const Profile = () => {
  const { user } = useAuth();
  const [displayName] = useState(user?.nom || 'User');

  const styles = {
    container: {
      maxWidth: '600px',
      margin: '0 auto'
    },
    header: {
      textAlign: 'center',
      marginBottom: '2rem'
    },
    headerTitle: {
      fontSize: '2rem',
      fontWeight: 700,
      color: '#2c3e50',
      margin: '0 0 0.5rem'
    },
    headerSub: {
      color: '#7f8c8d',
      fontSize: '0.95rem',
      margin: 0
    },
    profileCard: {
      background: '#ffffff',
      borderRadius: '16px',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
      overflow: 'hidden'
    },
    profileHeader: {
      background: 'linear-gradient(135deg, #2d5a8c 0%, #4a7dc7 100%)',
      padding: '3rem 2rem',
      textAlign: 'center',
      color: 'white'
    },
    avatarContainer: {
      display: 'flex',
      justifyContent: 'center',
      marginBottom: '1.5rem'
    },
    avatar: {
      width: 100,
      height: 100,
      borderRadius: '50%',
      background: 'rgba(255, 255, 255, 0.2)',
      border: '4px solid rgba(255, 255, 255, 0.3)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '2.5rem',
      fontWeight: 700,
      color: 'white'
    },
    userName: {
      fontSize: '1.8rem',
      fontWeight: 700,
      margin: 0,
      color: 'white'
    },
    userRole: {
      fontSize: '0.95rem',
      opacity: 0.9,
      marginTop: '0.5rem',
      textTransform: 'capitalize',
      color: 'white'
    },
    profileContent: {
      padding: '2rem'
    },
    infoSection: {
      marginBottom: '2rem'
    },
    infoRow: {
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
      padding: '1.2rem',
      borderRadius: '10px',
      backgroundColor: '#f8f9fa',
      marginBottom: '1rem',
      transition: 'all 0.3s ease'
    },
    infoRowHover: {
      backgroundColor: '#e8f0f8'
    },
    infoIcon: {
      fontSize: '1.3rem',
      color: '#4a7dc7',
      minWidth: '25px',
      textAlign: 'center'
    },
    infoContent: {
      flex: 1
    },
    infoLabel: {
      fontSize: '0.8rem',
      color: '#95a5a6',
      fontWeight: 600,
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      margin: '0 0 0.3rem'
    },
    infoValue: {
      fontSize: '1.05rem',
      color: '#2c3e50',
      fontWeight: 600,
      margin: 0
    },
    badgeContainer: {
      marginTop: '2rem',
      paddingTop: '2rem',
      borderTop: '1px solid #ecf0f1'
    },
    badge: {
      display: 'inline-block',
      padding: '0.6rem 1.2rem',
      borderRadius: '20px',
      fontSize: '0.9rem',
      fontWeight: 600,
      backgroundColor: '#eff6fe',
      color: '#4a7dc7'
    },
    footerText: {
      textAlign: 'center',
      marginTop: '2rem',
      color: '#95a5a6',
      fontSize: '0.9rem'
    }
  };

  return (
    <div style={styles.container}>
      {/* Page Header */}
      <div style={styles.header}>
        <h1 style={styles.headerTitle}>My Profile</h1>
        <p style={styles.headerSub}>Manage your account information</p>
      </div>

      {/* Profile Card */}
      <div style={styles.profileCard}>
        {/* Profile Header with Avatar */}
        <div style={styles.profileHeader}>
          <div style={styles.avatarContainer}>
            <div style={styles.avatar}>
              {displayName?.charAt(0).toUpperCase() || 'U'}
            </div>
          </div>
          <p style={styles.userName}>{displayName}</p>
          <p style={styles.userRole}>{user?.role}</p>
        </div>

        {/* Profile Content */}
        <div style={styles.profileContent}>
          {/* Contact Information Section */}
          <div style={styles.infoSection}>
            <h3 style={{ fontSize: '1.1rem', color: '#2c3e50', marginBottom: '1rem', marginTop: 0 }}>
              Account Information
            </h3>

            {/* Email */}
            <div style={styles.infoRow}>
              <div style={styles.infoIcon}>
                <FontAwesomeIcon icon={faEnvelope} />
              </div>
              <div style={styles.infoContent}>
                <p style={styles.infoLabel}>Email Address</p>
                <p style={styles.infoValue}>{user?.email}</p>
              </div>
            </div>

            {/* Role */}
            <div style={styles.infoRow}>
              <div style={styles.infoIcon}>
                <FontAwesomeIcon icon={faBriefcase} />
              </div>
              <div style={styles.infoContent}>
                <p style={styles.infoLabel}>Account Role</p>
                <p style={styles.infoValue}>{user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'Member'}</p>
              </div>
            </div>

            {/* User ID (Optional) */}
            <div style={styles.infoRow}>
              <div style={styles.infoIcon}>
                <FontAwesomeIcon icon={faUser} />
              </div>
              <div style={styles.infoContent}>
                <p style={styles.infoLabel}>User ID</p>
                <p style={styles.infoValue}>{user?.id || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Status Badge */}
          <div style={styles.badgeContainer}>
            <h3 style={{ fontSize: '1.1rem', color: '#2c3e50', marginTop: 0, marginBottom: '1rem' }}>
              Status
            </h3>
            <span style={styles.badge}>
              ✓ Active Account
            </span>
          </div>

          {/* Footer Text */}
          <p style={styles.footerText}>
            Your profile information is secure and private.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Profile;