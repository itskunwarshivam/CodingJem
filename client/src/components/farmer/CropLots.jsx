import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const COMMODITIES = ['Wheat','Rice','Maize','Soybean','Cotton','Sugarcane','Potato','Onion','Tomato','Pulses','Groundnut','Mustard'];
const GRADES = ['A','B','C','FAQ','Premium'];
const empty = { commodity: 'Wheat', variety: '', quantity: '', expectedPrice: '', location: '', moisture: '', foreignMatter: '', damagedGrains: '', grade: 'FAQ' };

export default function CropLots() {
  const [lots, setLots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = () => api.get('/lots/my').then(r => setLots(r.data.lots || [])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async e => {
    e.preventDefault(); setError(''); setSubmitting(true);
    try {
      await api.post('/lots', form);
      setShowForm(false); setForm(empty); load();
    } catch (err) { setError(err.response?.data?.error || err.message || 'Failed to create lot'); }
    finally { setSubmitting(false); }
  };

  const deleteLot = async id => {
    if (!window.confirm('Remove this lot?')) return;
    await api.delete(`/lots/${id}`);
    setLots(l => l.filter(x => x._id !== id));
  };

  return (
    <div>
      <div className="page-header">
        <h2>🌾 My Crop Lots</h2>
        <button className="btn btn-primary" onClick={() => { setShowForm(true); setError(''); }}>+ New Lot</button>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div className="modal">
            <h3>🌾 Create New Crop Lot</h3>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="grid-2">
                <div className="form-group">
                  <label>Commodity *</label>
                  <select value={form.commodity} onChange={e => set('commodity', e.target.value)}>{COMMODITIES.map(c => <option key={c}>{c}</option>)}</select>
                </div>
                <div className="form-group">
                  <label>Variety</label>
                  <input value={form.variety} onChange={e => set('variety', e.target.value)} placeholder="HD-2967" />
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label>Quantity (Qtl) *</label>
                  <input type="number" min="1" value={form.quantity} onChange={e => set('quantity', e.target.value)} required />
                </div>
                <div className="form-group">
                  <label>Price/Qtl (₹) *</label>
                  <input type="number" min="0" value={form.expectedPrice} onChange={e => set('expectedPrice', e.target.value)} required />
                </div>
              </div>
              <div className="form-group">
                <label>Location / Mandi</label>
                <input value={form.location} onChange={e => set('location', e.target.value)} placeholder="Ludhiana Mandi" />
              </div>
              <div className="grid-3">
                <div className="form-group">
                  <label>Moisture %</label>
                  <input type="number" min="0" max="100" value={form.moisture} onChange={e => set('moisture', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Foreign Matter %</label>
                  <input type="number" min="0" max="100" value={form.foreignMatter} onChange={e => set('foreignMatter', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Damaged Grains %</label>
                  <input type="number" min="0" max="100" value={form.damagedGrains} onChange={e => set('damagedGrains', e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label>AGMARK Grade</label>
                <select value={form.grade} onChange={e => set('grade', e.target.value)}>{GRADES.map(g => <option key={g}>{g}</option>)}</select>
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
                <button type="button" onClick={() => setShowForm(false)} className="btn btn-outline">Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? 'Creating...' : 'Create Lot'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card">
        {loading ? <div className="loading">Loading lots...</div> : lots.length === 0 ? (
          <p style={{ color: '#94a3b8', textAlign: 'center', padding: '32px' }}>No lots yet. Create your first crop lot above!</p>
        ) : (
          <table>
            <thead>
              <tr><th>Lot ID</th><th>Commodity</th><th>Qty (Q)</th><th>₹/Qtl</th><th>Grade</th><th>Location</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {lots.map(lot => (
                <tr key={lot._id}>
                  <td><code style={{ color: '#60a5fa', fontSize: '0.78rem' }}>{lot.lotId}</code></td>
                  <td>{lot.commodity} {lot.variety && <span style={{ color: '#94a3b8', fontSize: '0.78rem' }}>({lot.variety})</span>}</td>
                  <td>{lot.quantity}</td>
                  <td>₹{lot.expectedPrice}</td>
                  <td><span className="badge badge-green">{lot.grade || 'FAQ'}</span></td>
                  <td style={{ color: '#94a3b8', fontSize: '0.82rem' }}>{lot.location || '—'}</td>
                  <td><span className={`badge badge-${lot.status === 'Listed' ? 'green' : lot.status === 'Sold' ? 'blue' : 'red'}`}>{lot.status}</span></td>
                  <td>
                    {lot.status === 'Listed' && (
                      <button className="btn btn-danger btn-sm" onClick={() => deleteLot(lot._id)}>🗑️</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
