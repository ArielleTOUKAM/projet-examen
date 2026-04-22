import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useAuth } from '../store/AuthContext';
import Navbar from '../components/Navbar';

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

  if (!project) return <div>Loading...</div>;

  return (
    <div>
      <Navbar />
      <div className="container">
        <button onClick={() => navigate('/projects')} className="btn-back">← Back</button>
        <h1>{project.titre}</h1>
        <p>{project.description}</p>
        <small>Created by {project.createur_nom}</small>

        <div className="tasks-header">
          <h2>Tasks</h2>
          <div className="tasks-controls">
            <select value={filterStatut} onChange={(e) => setFilterStatut(e.target.value)}>
              <option value="">All statuses</option>
              <option value="todo">To Do</option>
              <option value="inprogress">In Progress</option>
              <option value="done">Done</option>
            </select>
            {user?.role === 'admin' && (
              <button onClick={() => setShowForm(!showForm)} className="btn-primary">
                + Add Task
              </button>
            )}
          </div>
        </div>

        {showForm && (
          <div className="form-card">
            <h3>New Task</h3>
            <form onSubmit={handleCreateTask}>
              <input
                type="text" placeholder="Task title"
                value={form.titre}
                onChange={(e) => setForm({ ...form, titre: e.target.value })}
              />
              <textarea
                placeholder="Description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
              <select value={form.assigne_a} onChange={(e) => setForm({ ...form, assigne_a: e.target.value })}>
                <option value="">Assign to...</option>
                {users.map(u => <option key={u.id} value={u.id}>{u.nom}</option>)}
              </select>
              <input
                type="date" value={form.echeance}
                onChange={(e) => setForm({ ...form, echeance: e.target.value })}
              />
              <button type="submit" className="btn-primary">Create Task</button>
              <button type="button" onClick={() => setShowForm(false)}>Cancel</button>
            </form>
          </div>
        )}

        <div className="tasks-list">
          {tasks.map((task) => (
            <div key={task.id} className={`task-card status-${task.statut}`}>
              <div className="task-info">
                <h4>{task.titre}</h4>
                <p>{task.description}</p>
                <small>Assigned to: {task.assigne_nom || 'Unassigned'}</small>
                {task.echeance && <small> | Due: {task.echeance?.split('T')[0]}</small>}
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
                  <button onClick={() => handleDeleteTask(task.id)} className="btn-danger">
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
          {tasks.length === 0 && <p>No tasks found.</p>}
        </div>
      </div>
    </div>
  );
};

export default ProjectDetail;