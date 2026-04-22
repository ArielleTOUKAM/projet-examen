import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useAuth } from '../store/AuthContext';
import Navbar from '../components/Navbar';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ titre: '', description: '' });
  const { user } = useAuth();
  const navigate = useNavigate();

  const fetchProjects = async () => {
    try {
      const res = await api.get(`/projects?page=${page}&search=${search}`);
      setProjects(res.data.projects);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      toast.error('Failed to load projects');
    }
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

  return (
    <div>
      <Navbar />
      <div className="container">
        <div className="page-header">
          <h1>Projects</h1>
          {user?.role === 'admin' && (
            <button onClick={() => setShowForm(!showForm)} className="btn-primary">
              + New Project
            </button>
          )}
        </div>

        {showForm && (
          <div className="form-card">
            <h3>New Project</h3>
            <form onSubmit={handleCreate}>
              <input
                type="text"
                placeholder="Project title"
                value={form.titre}
                onChange={(e) => setForm({ ...form, titre: e.target.value })}
              />
              <textarea
                placeholder="Description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
              <button type="submit" className="btn-primary">Create</button>
              <button type="button" onClick={() => setShowForm(false)}>Cancel</button>
            </form>
          </div>
        )}

        <input
          type="text"
          placeholder="Search projects..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="search-input"
        />

        <div className="projects-grid">
          {projects.map((p) => (
            <div key={p.id} className="project-card">
              <h3>{p.titre}</h3>
              <p>{p.description}</p>
              <small>By {p.createur_nom}</small>
              <div className="card-actions">
                <button onClick={() => navigate(`/projects/${p.id}`)} className="btn-primary">
                  View
                </button>
                {(user?.role === 'admin' || user?.id === p.createur_id) && (
                  <button onClick={() => handleDelete(p.id)} className="btn-danger">
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="pagination">
          <button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span>Page {page} of {totalPages}</span>
          <button disabled={page === totalPages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      </div>
    </div>
  );
};

export default Projects;