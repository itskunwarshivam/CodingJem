import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const CATEGORIES = ['Quality', 'Payment', 'Delivery', 'Fraud', 'Other'];

export default function Disputes() {
  const { user } = useAuth();
  const [disputes, setDisputes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ category: 'Payment', description: '' });
  const [msg, setMsg] = useState('');

  const load = () => api.get('/disputes').then(r => setDisputes(r.data.disputes || [])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      await api.post('/disputes', form);
      setShowForm(false);
      setForm({ category: 'Payment', description: '' });
      setMsg('Dispute filed successfully!');
      load();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) { setMsg(`Error: ${err.message}`); }
  };

  const resolve = async id => {
    try {
      await api.put(`/disputes/${id}/resolve`, { resolution: 'Resolved by CodingJem admin team.' });
      setMsg('Dispute resolved!');
      load();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) { setMsg(`Error: ${err.message}`); }
  };

  return (
    <div>
      <div className="page-header">
        <h2>⚠️ Dispute Board</h2>
        <button className="btn btn-primary" onClick={() => { setShowForm(true); setMsg(''); }}>+ File Dispute</button>
      </div>
      {msg && <div className={`alert ${msg.startsWith('Error') ? 'alert-error' : 'alert-success'}`}>{msg}</div>}

      {showForm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div className="modal">
            <h3>⚠️ File a Dispute</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Category</label>
                <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Description *</label>
                <textarea rows={4} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} required placeholder="Describe the issue in detail..." />
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Submit Dispute</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card">
        {loading ? <div className="loading">Loading disputes...</div> : disputes.length === 0 ? (
          <p style={{ color: '#94a3b8', textAlign: 'center', padding: '32px' }}>No disputes filed yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Dispute ID</th><th>Category</th>
                {user?.role === 'Admin' && <th>Filed By</th>}
                <th>Description</th><th>Status</th><th>Date</th>
                {user?.role === 'Admin' && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {disputes.map(d => (
                <tr key={d._id}>
                  <td><code style={{ color: '#60a5fa', fontSize: '0.78rem' }}>{d.disputeId}</code></td>
                  <td><span className="badge badge-yellow">{d.category}</span></td>
                  {user?.role === 'Admin' && <td style={{ fontWeight: 600 }}>{d.raisedBy?.name || d.raisedByName}</td>}
                  <td style={{ maxWidth: '220px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#94a3b8', fontSize: '0.83rem' }}>{d.description}</td>
                  <td><span className={`badge badge-${d.status === 'Resolved' ? 'green' : d.status === 'Open' ? 'red' : 'yellow'}`}>{d.status}</span></td>
                  <td style={{ color: '#94a3b8' }}>{new Date(d.createdAt).toLocaleDateString('en-IN')}</td>
                  {user?.role === 'Admin' && (
                    <td>
                      {d.status !== 'Resolved' && (
                        <button className="btn btn-primary btn-sm" onClick={() => resolve(d._id)}>✅ Resolve</button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
