import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const PRIORITIES = ['Low', 'Normal', 'High', 'Critical'];
const ROLES = ['All', 'Farmer', 'FPO', 'Buyer', 'Logistics Provider'];
const priColor = { Low: 'blue', Normal: 'green', High: 'yellow', Critical: 'red' };
const empty = { title: '', body: '', priority: 'Normal', targetRole: 'All', expiresAt: '' };

export default function Announcements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(empty);
  const [msg, setMsg] = useState('');

  const load = () => api.get('/admin/announcements').then(r => setAnnouncements(r.data.announcements || [])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const submit = async e => {
    e.preventDefault();
    try {
      await api.post('/admin/announcements', form);
      setShowForm(false); setForm(empty);
      setMsg('📢 Announcement posted!');
      load();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) { setMsg(`Error: ${err.message}`); }
  };

  const toggleActive = async (id, current) => {
    await api.put(`/admin/announcements/${id}`, { isActive: !current });
    load();
  };

  const del = async id => {
    if (!window.confirm('Delete this announcement?')) return;
    await api.delete(`/admin/announcements/${id}`);
    load();
  };

  return (
    <div>
      <div className="page-header">
        <h2>📢 Announcements</h2>
        <button className="btn btn-primary" onClick={() => { setShowForm(true); setMsg(''); }}>+ New Announcement</button>
      </div>
      {msg && <div className={`alert ${msg.startsWith('Error') ? 'alert-error' : 'alert-success'}`}>{msg}</div>}

      {showForm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div className="modal">
            <h3>📢 Post Announcement</h3>
            <form onSubmit={submit}>
              <div className="form-group">
                <label>Title *</label>
                <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="🌾 Wheat MSP revised to ₹2275/Qtl" required />
              </div>
              <div className="form-group">
                <label>Message *</label>
                <textarea rows={4} value={form.body} onChange={e => setForm(f => ({ ...f, body: e.target.value }))} placeholder="Full announcement details..." required />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label>Priority</label>
                  <select value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
                    {PRIORITIES.map(p => <option key={p}>{p}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Target Role</label>
                  <select value={form.targetRole} onChange={e => setForm(f => ({ ...f, targetRole: e.target.value }))}>
                    {ROLES.map(r => <option key={r}>{r}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Expires At (optional)</label>
                <input type="date" value={form.expiresAt} onChange={e => setForm(f => ({ ...f, expiresAt: e.target.value }))} />
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Post</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {loading ? <div className="loading">Loading...</div> : announcements.length === 0 ? (
          <div className="card"><p style={{ color: '#94a3b8', textAlign: 'center', padding: '24px' }}>No announcements yet.</p></div>
        ) : announcements.map(a => (
          <div key={a._id} className="card" style={{ opacity: a.isActive ? 1 : 0.5 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <span className={`badge badge-${priColor[a.priority] || 'blue'}`}>{a.priority}</span>
                  <span className="badge badge-blue">{a.targetRole}</span>
                  {!a.isActive && <span className="badge badge-red">Inactive</span>}
                </div>
                <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '6px' }}>{a.title}</div>
                <div style={{ color: '#94a3b8', fontSize: '0.87rem', lineHeight: 1.5 }}>{a.body}</div>
                <div style={{ fontSize: '0.75rem', color: '#4b5563', marginTop: '8px' }}>
                  Posted by {a.postedByName} • {new Date(a.createdAt).toLocaleDateString('en-IN')}
                  {a.expiresAt && <span style={{ marginLeft: '8px' }}>• Expires {new Date(a.expiresAt).toLocaleDateString('en-IN')}</span>}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                <button className="btn btn-outline btn-sm" onClick={() => toggleActive(a._id, a.isActive)}>
                  {a.isActive ? 'Deactivate' : 'Activate'}
                </button>
                <button className="btn btn-danger btn-sm" onClick={() => del(a._id)}>🗑️</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
