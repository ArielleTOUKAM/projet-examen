import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faFolder, 
  faTasks, 
  faCheckCircle, 
  faClock,
  faUsers,
  faChartBar
} from '@fortawesome/free-solid-svg-icons';
import { toast } from 'react-toastify';
import api from '../services/api';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalProjects: 0,
    totalTasks: 0,
    completedTasks: 0,
    inProgressTasks: 0,
    totalUsers: 0
  });
  const [recentTasks, setRecentTasks] = useState([]);
  const [recentProjects, setRecentProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // Fetch projects
      const projectsRes = await api.get('/projects?page=1&search=');
      const projects = projectsRes.data.projects || [];
      
      // Fetch tasks (we'll calculate stats from projects)
      let totalTasks = 0;
      let completedTasks = 0;
      let inProgressTasks = 0;
      let allRecentTasks = [];

      for (const project of projects) {
        try {
          const tasksRes = await api.get(`/projects/${project.id}/tasks`);
          const tasks = tasksRes.data || [];
          
          totalTasks += tasks.length;
          completedTasks += tasks.filter(t => t.statut === 'done').length;
          inProgressTasks += tasks.filter(t => t.statut === 'inprogress').length;
          allRecentTasks = [...allRecentTasks, ...tasks];
        } catch (err) {
          // Silently fail for individual project tasks
        }
      }

      setStats({
        totalProjects: projects.length,
        totalTasks,
        completedTasks,
        inProgressTasks,
        totalUsers: 3 // Based on seed data
      });

      setRecentProjects(projects.slice(0, 5));
      setRecentTasks(allRecentTasks.slice(0, 5));
      
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ icon, label, value, subtitle }) => (
    <div style={styles.statCard}>
      <div style={styles.statIconContainer}>
        <FontAwesomeIcon icon={icon} style={styles.statIcon} />
      </div>
      <div>
        <p style={styles.statLabel}>{label}</p>
        <p style={styles.statValue}>{value}</p>
        {subtitle && <p style={styles.statSubtitle}>{subtitle}</p>}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="container">
      {/* Page Header */}
      <div style={styles.header}>
        <h1>Dashboard</h1>
        <p style={styles.headerSub}>Overview of your projects and tasks</p>
      </div>

      {/* Stats Grid */}
      <div style={styles.statsGrid}>
        <StatCard 
          icon={faFolder} 
          label="Projects" 
          value={stats.totalProjects} 
          subtitle="Total projects"
        />
        <StatCard 
          icon={faTasks} 
          label="Total Tasks" 
          value={stats.totalTasks} 
          subtitle="All tasks"
        />
        <StatCard 
          icon={faClock} 
          label="In Progress" 
          value={stats.inProgressTasks} 
          subtitle="Running tasks"
        />
        <StatCard 
          icon={faCheckCircle} 
          label="Completed" 
          value={stats.completedTasks} 
          subtitle="Done tasks"
        />
      </div>

      <div style={styles.contentGrid}>
        {/* Recent Projects */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Recent Projects</h2>
          {recentProjects.length > 0 ? (
            <div style={styles.list}>
              {recentProjects.map(project => (
                <div key={project.id} style={styles.listItem}>
                  <div style={styles.listItemIcon}>
                    <FontAwesomeIcon icon={faFolder} style={{ color: '#4a7dc7' }} />
                  </div>
                  <div style={styles.listItemContent}>
                    <p style={styles.listItemTitle}>{project.titre}</p>
                    <p style={styles.listItemDesc}>{project.description}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={styles.emptyState}>No projects yet</p>
          )}
        </div>

        {/* Recent Tasks */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Recent Tasks</h2>
          {recentTasks.length > 0 ? (
            <div style={styles.list}>
              {recentTasks.map(task => (
                <div key={task.id} style={styles.listItem}>
                  <div style={{
                    ...styles.listItemIcon,
                    color: task.statut === 'done' ? '#4a9d6f' : 
                           task.statut === 'inprogress' ? '#2d5a8c' : '#95a5a6'
                  }}>
                    <FontAwesomeIcon 
                      icon={task.statut === 'done' ? faCheckCircle : faClock} 
                    />
                  </div>
                  <div style={styles.listItemContent}>
                    <p style={styles.listItemTitle}>{task.titre}</p>
                    <p style={styles.listItemDesc}>
                      {task.assigne_nom ? `Assigned to ${task.assigne_nom}` : 'Unassigned'}
                    </p>
                  </div>
                  <span style={{
                    ...styles.badge,
                    backgroundColor: task.statut === 'done' ? '#e8f5f0' : 
                                     task.statut === 'inprogress' ? '#e8f0f8' : '#f5f6f7',
                    color: task.statut === 'done' ? '#4a9d6f' : 
                           task.statut === 'inprogress' ? '#2d5a8c' : '#95a5a6'
                  }}>
                    {task.statut === 'done' ? 'Done' : 
                     task.statut === 'inprogress' ? 'In Progress' : 'To Do'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p style={styles.emptyState}>No tasks yet</p>
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  header: {
    marginBottom: '2rem'
  },
  headerSub: {
    color: '#7f8c8d',
    marginTop: '0.5rem',
    fontSize: '0.95rem'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '1.5rem',
    marginBottom: '2rem'
  },
  statCard: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '1rem',
    backgroundColor: '#ffffff',
    padding: '1.5rem',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
    borderTop: '3px solid #4a7dc7',
    transition: 'all 0.3s ease'
  },
  statIconContainer: {
    width: '50px',
    height: '50px',
    borderRadius: '10px',
    backgroundColor: '#eff6fe',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0
  },
  statIcon: {
    fontSize: '1.5rem',
    color: '#4a7dc7'
  },
  statLabel: {
    margin: 0,
    color: '#7f8c8d',
    fontSize: '0.85rem',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  statValue: {
    margin: '0.3rem 0 0',
    color: '#2c3e50',
    fontSize: '1.8rem',
    fontWeight: 700
  },
  statSubtitle: {
    margin: '0.2rem 0 0',
    color: '#95a5a6',
    fontSize: '0.8rem'
  },
  contentGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '2rem'
  },
  section: {
    backgroundColor: '#ffffff',
    padding: '1.5rem',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
  },
  sectionTitle: {
    margin: '0 0 1.5rem',
    fontSize: '1.2rem',
    color: '#2c3e50',
    fontWeight: 600
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem'
  },
  listItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '1rem',
    padding: '1rem',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    transition: 'all 0.3s ease'
  },
  listItemIcon: {
    fontSize: '1.3rem',
    marginTop: '0.25rem',
    minWidth: '20px',
    textAlign: 'center'
  },
  listItemContent: {
    flex: 1,
    minWidth: 0
  },
  listItemTitle: {
    margin: '0 0 0.3rem',
    color: '#2c3e50',
    fontWeight: 600,
    fontSize: '0.95rem',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap'
  },
  listItemDesc: {
    margin: 0,
    color: '#95a5a6',
    fontSize: '0.85rem'
  },
  badge: {
    padding: '0.25rem 0.75rem',
    borderRadius: '20px',
    fontSize: '0.75rem',
    fontWeight: 600,
    whiteSpace: 'nowrap',
    marginTop: '0.25rem'
  },
  emptyState: {
    margin: 0,
    color: '#95a5a6',
    textAlign: 'center',
    padding: '2rem 1rem',
    fontSize: '0.95rem'
  }
};

export default Dashboard;
