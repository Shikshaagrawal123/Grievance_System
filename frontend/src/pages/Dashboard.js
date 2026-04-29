import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  getAllGrievances,
  submitGrievance,
  updateGrievance,
  deleteGrievance,
  searchGrievances
} from '../api';
import './Dashboard.css';

const CATEGORIES = ['Academic', 'Hostel', 'Transport', 'Other'];
const STATUSES = ['Pending', 'Resolved'];

const emptyForm = { title: '', description: '', category: 'Academic', status: 'Pending' };

export default function Dashboard() {
  const { student, logout } = useAuth();
  const navigate = useNavigate();

  const [grievances, setGrievances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('list'); // list | add
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const fetchGrievances = useCallback(async () => {
    try {
      const res = await getAllGrievances();
      setGrievances(res.data.grievances);
    } catch (err) {
      toast.error('Failed to load grievances');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGrievances();
  }, [fetchGrievances]);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const handleFormChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.category) {
      setFormError('All fields are required');
      return;
    }
    setSubmitting(true);
    try {
      if (editingId) {
        await updateGrievance(editingId, form);
        toast.success('Grievance updated successfully!');
      } else {
        await submitGrievance(form);
        toast.success('Grievance submitted successfully!');
      }
      setForm(emptyForm);
      setEditingId(null);
      setActiveTab('list');
      await fetchGrievances();
    } catch (err) {
      const msg = err.response?.data?.message || 'Operation failed';
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (g) => {
    setEditingId(g._id);
    setForm({ title: g.title, description: g.description, category: g.category, status: g.status });
    setActiveTab('add');
    setFormError('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this grievance?')) return;
    setDeletingId(id);
    try {
      await deleteGrievance(id);
      toast.success('Grievance deleted');
      setGrievances(grievances.filter(g => g._id !== id));
    } catch (err) {
      toast.error('Failed to delete');
    } finally {
      setDeletingId(null);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      fetchGrievances();
      return;
    }
    setSearching(true);
    try {
      const res = await searchGrievances(searchQuery);
      setGrievances(res.data.grievances);
    } catch (err) {
      toast.error('Search failed');
    } finally {
      setSearching(false);
    }
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    fetchGrievances();
  };

  const getCategoryClass = (cat) => `badge badge-${cat?.toLowerCase()}`;

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormError('');
    setActiveTab('list');
  };

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="brand-icon">⚡</span>
          <span className="brand-text">GrievanceHub</span>
        </div>

        <div className="sidebar-user">
          <div className="user-avatar">{student?.name?.charAt(0).toUpperCase()}</div>
          <div className="user-info">
            <span className="user-name">{student?.name}</span>
            <span className="user-email">{student?.email}</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <button
            className={`nav-item ${activeTab === 'list' ? 'active' : ''}`}
            onClick={() => { setActiveTab('list'); cancelEdit(); }}
          >
            <span>📋</span> My Grievances
            <span className="nav-count">{grievances.length}</span>
          </button>
          <button
            className={`nav-item ${activeTab === 'add' && !editingId ? 'active' : ''}`}
            onClick={() => { setActiveTab('add'); cancelEdit(); setEditingId(null); }}
          >
            <span>➕</span> New Grievance
          </button>
        </nav>

        <button className="btn-logout" onClick={handleLogout}>
          <span>🚪</span> Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Header */}
        <header className="dash-header">
          <div>
            <h2 className="dash-title">
              {activeTab === 'add' ? (editingId ? 'Edit Grievance' : 'New Grievance') : 'My Grievances'}
            </h2>
            <p className="dash-subtitle">
              {activeTab === 'add'
                ? (editingId ? 'Update your grievance details below' : 'Fill in the form to submit a new complaint')
                : `You have ${grievances.length} grievance${grievances.length !== 1 ? 's' : ''} on record`}
            </p>
          </div>
          {activeTab === 'list' && (
            <button className="btn btn-primary" onClick={() => setActiveTab('add')}>
              + New Grievance
            </button>
          )}
        </header>

        {/* Grievance Form */}
        {activeTab === 'add' && (
          <div className="form-card animate-fade">
            {formError && <div className="error-msg">⚠️ {formError}</div>}
            <form onSubmit={handleSubmit} className="grievance-form">
              <div className="form-row">
                <div className="form-group">
                  <label className="label">Grievance Title</label>
                  <input
                    name="title"
                    placeholder="Brief title of your complaint"
                    value={form.title}
                    onChange={handleFormChange}
                  />
                </div>
                <div className="form-group">
                  <label className="label">Category</label>
                  <select name="category" value={form.category} onChange={handleFormChange}>
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="label">Description</label>
                <textarea
                  name="description"
                  rows={5}
                  placeholder="Describe your grievance in detail..."
                  value={form.description}
                  onChange={handleFormChange}
                />
              </div>

              {editingId && (
                <div className="form-group">
                  <label className="label">Status</label>
                  <select name="status" value={form.status} onChange={handleFormChange}>
                    {STATUSES.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              )}

              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={cancelEdit}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting
                    ? <><span className="spinner"></span> {editingId ? 'Updating...' : 'Submitting...'}</>
                    : (editingId ? 'Update Grievance' : 'Submit Grievance')}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Grievances List */}
        {activeTab === 'list' && (
          <div className="animate-fade">
            {/* Search Bar */}
            <form onSubmit={handleSearch} className="search-bar">
              <input
                type="text"
                placeholder="Search grievances by title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button type="submit" className="btn btn-primary btn-sm" disabled={searching}>
                {searching ? <span className="spinner"></span> : '🔍'} Search
              </button>
              {searchQuery && (
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleClearSearch}>
                  ✕ Clear
                </button>
              )}
            </form>

            {/* Stats Row */}
            <div className="stats-row">
              <div className="stat-card">
                <span className="stat-num">{grievances.length}</span>
                <span className="stat-label">Total</span>
              </div>
              <div className="stat-card">
                <span className="stat-num" style={{ color: 'var(--warning)' }}>
                  {grievances.filter(g => g.status === 'Pending').length}
                </span>
                <span className="stat-label">Pending</span>
              </div>
              <div className="stat-card">
                <span className="stat-num" style={{ color: 'var(--success)' }}>
                  {grievances.filter(g => g.status === 'Resolved').length}
                </span>
                <span className="stat-label">Resolved</span>
              </div>
            </div>

            {/* Grievance Cards */}
            {loading ? (
              <div className="loading-state">
                <div className="spinner" style={{ width: 40, height: 40, borderWidth: 3 }}></div>
                <p>Loading grievances...</p>
              </div>
            ) : grievances.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📭</div>
                <h3>No grievances found</h3>
                <p>{searchQuery ? 'No results match your search.' : 'Click "New Grievance" to submit your first complaint.'}</p>
              </div>
            ) : (
              <div className="grievance-list">
                {grievances.map((g) => (
                  <div key={g._id} className="grievance-card animate-slide">
                    <div className="gc-header">
                      <h3 className="gc-title">{g.title}</h3>
                      <div className="gc-badges">
                        <span className={getCategoryClass(g.category)}>{g.category}</span>
                        <span className={`badge badge-${g.status.toLowerCase()}`}>{g.status}</span>
                      </div>
                    </div>
                    <p className="gc-desc">{g.description}</p>
                    <div className="gc-footer">
                      <span className="gc-date">
                        📅 {new Date(g.date || g.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'short', year: 'numeric'
                        })}
                      </span>
                      <div className="gc-actions">
                        <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(g)}>
                          ✏️ Edit
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(g._id)}
                          disabled={deletingId === g._id}
                        >
                          {deletingId === g._id ? <span className="spinner"></span> : '🗑️'} Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
