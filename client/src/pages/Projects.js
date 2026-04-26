import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faPlus, 
  faTrash, 
  faEye, 
  faSearch,
  faChevronLeft,
  faChevronRight,
  faFolder,
  faTasks,
  faCircle
} from '@fortawesome/free-solid-svg-icons';
import api from '../services/api';
import { useAuth } from '../store/AuthContext';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [projectStats, setProjectStats] = useState({});
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ titre: '', description: '' });
  const [loadingStats, setLoadingStats] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const fetchProjects = async () => {
    try {
      const res = await api.get(`/projects?page=${page}&search=${search}`);
      setProjects(res.data.projects);
      setTotalPages(res.data.totalPages);
      fetchProjectStats(res.data.projects);
    } catch (err) {
      toast.error('Failed to load projects');
    }
  };

  const fetchProjectStats = async (projectsList) => {
    setLoadingStats(true);
    const stats = {};
    
    for (const project of projectsList) {
      try {
        const tasksRes = await api.get(`/projects/${project.id}/tasks`);
        const tasks = tasksRes.data || [];
        
        stats[project.id] = {
          total: tasks.length,
          todo: tasks.filter(t => t.statut === 'todo').length,
          inprogress: tasks.filter(t => t.statut === 'inprogress').length,
          done: tasks.filter(t => t.statut === 'done').length
        };
      } catch (err) {
        stats[project.id] = { total: 0, todo: 0, inprogress: 0, done: 0 };
      }
    }
    
    setProjectStats(stats);
    setLoadingStats(false);
  };

  useEffect(() => { fetchProjects(); }, [page, search]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.titre) { toast.error('Title required'); return; }
    try {
      await api.post('/projects', form);
      toast.success('Project created!');
      setForm({ titre: '', description: '' });
      setShowForm(false);
      setPage(1);
      fetchProjects();
    } catch (err) {
      toast.error('Failed to create project');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project?')) return;
    try {
      await api.delete(`/projects/${id}`);
      toast.success('Project deleted');
      fetchProjects();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  const getProgressPercentage = (projectId) => {
    const stats = projectStats[projectId];
    if (!stats || stats.total === 0) return 0;
    return Math.round((stats.done / stats.total) * 100);
  };

  const ProjectCard = ({ project }) => {
    const stats = projectStats[project.id] || { total: 0, todo: 0, inprogress: 0, done: 0 };
    const progressPercent = getProgressPercentage(project.id);

    return (
      <div style={styles.projectCard}>
        {/* Card Header */}
        <div style={styles.cardHeader}>
          <div style={styles.headerTitle}>
            <FontAwesomeIcon icon={faFolder} style={styles.folderIcon} />
            <h3 style={styles.title}>{project.titre}</h3>
          </div>
          <span style={styles.projectId}>#{project.id}</span>
        </div>

        {/* Description */}
        <p style={styles.description}>{project.description || 'No description'}</p>

        {/* Meta Info */}
        <div style={styles.metaInfo}>
          <span style={styles.creator}>👤 {project.createur_nom}</span>
        </div>

        {/* Stats Section */}
        <div style={styles.statsContainer}>
          <h4 style={styles.statsTitle}>Tasks</h4>
          <div style={styles.statsBars}>
            {/* To Do */}
            <div style={styles.statRow}>
              <div style={styles.statLabel}>
                <span style={{ ...styles.statDot, backgroundColor: '#f39c12' }}></span>
                To Do
              </div>
              <div style={styles.statValue}>{stats.todo}</div>
            </div>

            {/* In Progress */}
            <div style={styles.statRow}>
              <div style={styles.statLabel}>
                <span style={{ ...styles.statDot, backgroundColor: '#2d5a8c' }}></span>
                In Progress
              </div>
              <div style={styles.statValue}>{stats.inprogress}</div>
            </div>

            {/* Done */}
            <div style={styles.statRow}>
              <div style={styles.statLabel}>
                <span style={{ ...styles.statDot, backgroundColor: '#4a9d6f' }}></span>
                Completed
              </div>
              <div style={styles.statValue}>{stats.done}</div>
            </div>
          </div>

          {/* Progress Bar */}
          <div style={styles.progressContainer}>
            <div style={styles.progressLabel}>
              <span style={{ fontSize: '0.85rem', color: '#7f8c8d' }}>Progress</span>
              <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#2c3e50' }}>
                {progressPercent}%
              </span>
            </div>
            <div style={styles.progressBar}>
              <div
                style={{
                  ...styles.progressFill,
                  width: `${progressPercent}%`
                }}
              ></div>
            </div>
          </div>
        </div>

        {/* Total Tasks */}
        <div style={styles.totalTasks}>
          <FontAwesomeIcon icon={faTasks} style={{ color: '#7f8c8d', marginRight: '0.5rem' }} />
          <span style={{ color: '#7f8c8d', fontSize: '0.9rem' }}>
            {stats.total} {stats.total === 1 ? 'task' : 'tasks'}
          </span>
        </div>

        {/* Actions */}
        <div style={styles.cardActions}>
          <button 
            onClick={() => navigate(`/projects/${project.id}`)} 
            style={styles.btnPrimary}
          >
            <FontAwesomeIcon icon={faEye} style={{ marginRight: '0.5rem' }} />
            View Tasks
          </button>
          {(user?.role === 'admin' || user?.id === project.createur_id) && (
            <button 
              onClick={() => handleDelete(project.id)} 
              style={styles.btnDanger}
              title="Delete project"
            >
              <FontAwesomeIcon icon={faTrash} />
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div style={styles.container}>
      {/* Page Header */}
      <div style={styles.pageHeader}>
        <div>
          <h1 style={styles.pageTitle}>Projects</h1>
          <p style={styles.pageSubtitle}>Manage your projects and tasks</p>
        </div>
        {user?.role === 'admin' && (
          <button onClick={() => setShowForm(!showForm)} style={styles.btnPrimary}>
            <FontAwesomeIcon icon={faPlus} style={{ marginRight: '0.5rem' }} />
            New Project
          </button>
        )}
      </div>

      {/* Create Form */}
      {showForm && (
        <div style={styles.formCard}>
          <h3 style={styles.formTitle}>Create New Project</h3>
          <form onSubmit={handleCreate}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Project Title *</label>
              <input
                type="text"
                placeholder="Enter project name"
                value={form.titre}
                onChange={(e) => setForm({ ...form, titre: e.target.value })}
                style={styles.input}
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Description</label>
              <textarea
                placeholder="Describe your project"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                style={{...styles.input, resize: 'vertical', minHeight: '100px'}}
              />
            </div>
            <div style={styles.formActions}>
              <button type="submit" style={styles.btnPrimary}>Create Project</button>
              <button type="button" onClick={() => setShowForm(false)} style={styles.btnSecondary}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search Bar */}
      <div style={styles.searchContainer}>
        <div style={styles.searchWrapper}>
          <FontAwesomeIcon 
            icon={faSearch} 
            style={styles.searchIcon}
          />
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            style={styles.searchInput}
          />
        </div>
      </div>

      {/* Projects Grid */}
      {projects.length > 0 ? (
        <div style={styles.projectsGrid}>
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      ) : (
        <div style={styles.emptyState}>
          <FontAwesomeIcon 
            icon={faFolder} 
            style={styles.emptyIcon}
          />
          <h3 style={styles.emptyTitle}>No projects yet</h3>
          <p style={styles.emptyText}>
            {user?.role === 'admin' ? 'Create your first project to get started' : 'No projects available'}
          </p>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={styles.pagination}>
          <button 
            disabled={page === 1} 
            onClick={() => setPage(page - 1)}
            style={{...styles.paginationBtn, opacity: page === 1 ? 0.5 : 1, cursor: page === 1 ? 'not-allowed' : 'pointer'}}
          >
            <FontAwesomeIcon icon={faChevronLeft} style={{ marginRight: '0.5rem' }} />
            Previous
          </button>
          <span style={styles.pageInfo}>Page {page} of {totalPages}</span>
          <button 
            disabled={page === totalPages} 
            onClick={() => setPage(page + 1)}
            style={{...styles.paginationBtn, opacity: page === totalPages ? 0.5 : 1, cursor: page === totalPages ? 'not-allowed' : 'pointer'}}
          >
            Next
            <FontAwesomeIcon icon={faChevronRight} style={{ marginLeft: '0.5rem' }} />
          </button>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto'
  },
  pageHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '2rem',
    gap: '2rem'
  },
  pageTitle: {
    fontSize: '2rem',
    fontWeight: 700,
    color: '#2c3e50',
    margin: 0
  },
  pageSubtitle: {
    color: '#7f8c8d',
    marginTop: '0.5rem',
    fontSize: '0.95rem',
    margin: 0
  },
  btnPrimary: {
    background: '#4a7dc7',
    color: 'white',
    border: 'none',
    padding: '0.75rem 1.5rem',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: 600,
    transition: 'all 0.3s ease',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.95rem',
    whiteSpace: 'nowrap'
  },
  btnSecondary: {
    background: '#ecf0f1',
    color: '#2c3e50',
    border: '1px solid #bdc3c7',
    padding: '0.75rem 1.5rem',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: 600,
    transition: 'all 0.3s ease',
    fontSize: '0.95rem'
  },
  btnDanger: {
    background: '#e74c3c',
    color: 'white',
    border: 'none',
    padding: '0.6rem 0.8rem',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.9rem'
  },
  formCard: {
    background: '#ffffff',
    padding: '1.5rem',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
    marginBottom: '2rem'
  },
  formTitle: {
    fontSize: '1.2rem',
    fontWeight: 600,
    color: '#2c3e50',
    marginBottom: '1.5rem',
    margin: '0 0 1.5rem'
  },
  formGroup: {
    marginBottom: '1rem'
  },
  label: {
    display: 'block',
    marginBottom: '0.5rem',
    color: '#2c3e50',
    fontWeight: 600,
    fontSize: '0.9rem'
  },
  input: {
    width: '100%',
    padding: '0.75rem',
    border: '1px solid #bdc3c7',
    borderRadius: '8px',
    fontFamily: 'inherit',
    fontSize: '0.95rem',
    transition: 'border-color 0.3s ease'
  },
  formActions: {
    display: 'flex',
    gap: '1rem',
    marginTop: '1.5rem'
  },
  searchContainer: {
    marginBottom: '2rem'
  },
  searchWrapper: {
    position: 'relative'
  },
  searchIcon: {
    position: 'absolute',
    left: '1rem',
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#7f8c8d'
  },
  searchInput: {
    width: '100%',
    padding: '0.75rem 1rem 0.75rem 2.5rem',
    border: '1px solid #bdc3c7',
    borderRadius: '8px',
    fontSize: '0.95rem',
    transition: 'border-color 0.3s ease'
  },
  projectsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '1.5rem',
    marginBottom: '2rem'
  },
  projectCard: {
    background: '#ffffff',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
    padding: '1.5rem',
    transition: 'all 0.3s ease',
    border: '1px solid transparent',
    display: 'flex',
    flexDirection: 'column'
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '1rem'
  },
  headerTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    flex: 1
  },
  folderIcon: {
    fontSize: '1.5rem',
    color: '#4a7dc7'
  },
  title: {
    fontSize: '1.15rem',
    fontWeight: 700,
    color: '#2c3e50',
    margin: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap'
  },
  projectId: {
    fontSize: '0.8rem',
    color: '#95a5a6',
    fontWeight: 600,
    marginLeft: '0.5rem'
  },
  description: {
    color: '#7f8c8d',
    fontSize: '0.9rem',
    margin: '0 0 1rem',
    maxHeight: '2.7rem',
    overflow: 'hidden',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical'
  },
  metaInfo: {
    marginBottom: '1rem'
  },
  creator: {
    fontSize: '0.85rem',
    color: '#7f8c8d',
    fontWeight: 500
  },
  statsContainer: {
    background: '#f8f9fa',
    padding: '1rem',
    borderRadius: '8px',
    marginBottom: '1rem'
  },
  statsTitle: {
    fontSize: '0.85rem',
    fontWeight: 700,
    color: '#2c3e50',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    margin: '0 0 0.75rem'
  },
  statsBars: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    marginBottom: '1rem'
  },
  statRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '0.85rem'
  },
  statLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    color: '#7f8c8d',
    fontWeight: 500
  },
  statDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    display: 'inline-block'
  },
  statValue: {
    fontWeight: 700,
    color: '#2c3e50',
    fontSize: '0.95rem'
  },
  progressContainer: {
    marginTop: '1rem'
  },
  progressLabel: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '0.5rem',
    alignItems: 'center'
  },
  progressBar: {
    background: '#ecf0f1',
    height: '8px',
    borderRadius: '4px',
    overflow: 'hidden'
  },
  progressFill: {
    background: 'linear-gradient(90deg, #2d5a8c 0%, #4a9d6f 100%)',
    height: '100%',
    borderRadius: '4px',
    transition: 'width 0.3s ease'
  },
  totalTasks: {
    display: 'flex',
    alignItems: 'center',
    fontSize: '0.85rem',
    color: '#7f8c8d',
    marginBottom: '1rem'
  },
  cardActions: {
    display: 'flex',
    gap: '0.5rem',
    marginTop: 'auto'
  },
  emptyState: {
    textAlign: 'center',
    padding: '3rem',
    background: '#ffffff',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
  },
  emptyIcon: {
    fontSize: '3rem',
    color: '#bdc3c7',
    marginBottom: '1rem'
  },
  emptyTitle: {
    color: '#2c3e50',
    marginBottom: '0.5rem',
    fontSize: '1.2rem',
    fontWeight: 600
  },
  emptyText: {
    color: '#7f8c8d',
    fontSize: '0.95rem',
    margin: 0
  },
  pagination: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '1rem',
    marginTop: '2rem'
  },
  paginationBtn: {
    padding: '0.6rem 1rem',
    background: '#4a7dc7',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: 600,
    transition: 'all 0.3s ease',
    display: 'inline-flex',
    alignItems: 'center'
  },
  pageInfo: {
    color: '#7f8c8d',
    fontWeight: 600,
    fontSize: '0.95rem'
  }
};

export default Projects;