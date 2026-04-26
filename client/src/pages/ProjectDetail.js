import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faArrowLeft, 
  faPlus, 
  faTrash, 
  faClock, 
  faUser,
  faCheck,
  faCircle
} from '@fortawesome/free-solid-svg-icons';
import api from '../services/api';
import { useAuth } from '../store/AuthContext';

const ProjectDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [filterStatut, setFilterStatut] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ titre: '', description: '', assigne_a: '', echeance: '' });

  const fetchProject = async () => {
    try {
      const res = await api.get(`/projects/${id}`);
      setProject(res.data);
    } catch { navigate('/projects'); }
  };

  const fetchTasks = async () => {
    try {
      const res = await api.get(`/projects/${id}/tasks?statut=${filterStatut}`);
      setTasks(res.data);
    } catch { toast.error('Failed to load tasks'); }
  };

  const fetchUsers = async () => {
    try {
      const res = await api.get('/auth/users');
      setUsers(res.data);
    } catch {}
  };

  useEffect(() => { fetchProject(); fetchUsers(); }, []);
  useEffect(() => { fetchTasks(); }, [filterStatut]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!form.titre) { toast.error('Title required'); return; }
    try {
      await api.post(`/projects/${id}/tasks`, form);
      toast.success('Task created!');
      setForm({ titre: '', description: '', assigne_a: '', echeance: '' });
      setShowForm(false);
      fetchTasks();
    } catch { toast.error('Failed to create task'); }
  };

  const handleStatusChange = async (taskId, newStatus) => {
  try {
    const task = tasks.find(t => t.id === taskId);
    await api.put(`/projects/${id}/tasks/${taskId}`, {
      titre: task.titre,
      description: task.description,
      assigne_a: task.assigne_a,
      statut: newStatus,
      echeance: task.echeance
    });
    toast.success('Status updated!');
    fetchTasks();
  } catch {
    toast.error('Failed to update status');
  }
};

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await api.delete(`/projects/${id}/tasks/${taskId}`);
      toast.success('Task deleted');
      fetchTasks();
    } catch { toast.error('Failed to delete task'); }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'todo':
        return <FontAwesomeIcon icon={faCircle} className="status-icon" />;
      case 'inprogress':
        return <FontAwesomeIcon icon={faClock} className="status-icon" />;
      case 'done':
        return <FontAwesomeIcon icon={faCheck} className="status-icon" />;
      default:
        return null;
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'todo':
        return 'To Do';
      case 'inprogress':
        return 'In Progress';
      case 'done':
        return 'Done';
      default:
        return status;
    }
  };

  if (!project) return <div className="loading">Loading...</div>;

  return (
    <div className="container">
      <button onClick={() => navigate('/projects')} className="btn-back">
        <FontAwesomeIcon icon={faArrowLeft} />
        Back to Projects
      </button>

      {/* Project Header */}
      <div className="project-header" style={{ marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{project.titre}</h1>
          <p style={{ color: '#7f8c8d', marginBottom: '1rem' }}>{project.description}</p>
          <small style={{ color: '#95a5a6' }}>Created by <strong>{project.createur_nom}</strong></small>
        </div>
      </div>

      {/* Tasks Header */}
      <div className="tasks-header">
        <h2>Tasks</h2>
        <div className="tasks-controls">
          <select value={filterStatut} onChange={(e) => setFilterStatut(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="todo">To Do</option>
            <option value="inprogress">In Progress</option>
            <option value="done">Done</option>
          </select>
          {user?.role === 'admin' && (
            <button onClick={() => setShowForm(!showForm)} className="btn-primary">
              <FontAwesomeIcon icon={faPlus} />
              Add Task
            </button>
          )}
        </div>
      </div>

      {/* Add Task Form */}
      {showForm && (
        <div className="form-card">
          <h3 style={{ marginBottom: '1.5rem' }}>Create New Task</h3>
          <form onSubmit={handleCreateTask}>
            <div className="form-group">
              <label>Task Title *</label>
              <input
                type="text"
                placeholder="Enter task title"
                value={form.titre}
                onChange={(e) => setForm({ ...form, titre: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                placeholder="Task description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Assign to</label>
              <select value={form.assigne_a} onChange={(e) => setForm({ ...form, assigne_a: e.target.value })}>
                <option value="">Select team member...</option>
                {users.map(u => <option key={u.id} value={u.id}>{u.nom}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Due Date</label>
              <input
                type="date"
                value={form.echeance}
                onChange={(e) => setForm({ ...form, echeance: e.target.value })}
              />
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button type="submit" className="btn-primary">Create Task</button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Tasks List */}
      <div className="tasks-list">
        {tasks.length > 0 ? (
          tasks.map((task) => (
            <div key={task.id} className={`task-card status-${task.statut}`}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', flex: 1 }}>
                <div style={{ fontSize: '1.3rem', marginTop: '0.25rem' }}>
                  {getStatusIcon(task.statut)}
                </div>
                <div className="task-info">
                  <h4 className="task-title">{task.titre}</h4>
                  {task.description && <p className="task-desc">{task.description}</p>}
                  <div className="task-meta">
                    {task.assigne_nom && (
                      <span>
                        <FontAwesomeIcon icon={faUser} style={{ marginRight: '0.3rem' }} />
                        {task.assigne_nom}
                      </span>
                    )}
                    {task.echeance && (
                      <span>
                        <FontAwesomeIcon icon={faClock} style={{ marginRight: '0.3rem' }} />
                        {new Date(task.echeance).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="task-actions">
                <select
                  value={task.statut}
                  onChange={(e) => handleStatusChange(task.id, e.target.value)}
                >
                  <option value="todo">To Do</option>
                  <option value="inprogress">In Progress</option>
                  <option value="done">Done</option>
                </select>
                {user?.role === 'admin' && (
                  <button
                    onClick={() => handleDeleteTask(task.id)}
                    className="btn-danger"
                    title="Delete task"
                  >
                    <FontAwesomeIcon icon={faTrash} />
                  </button>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="empty-state">
            <h3>No tasks yet</h3>
            <p>Create a new task to get started</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectDetail;