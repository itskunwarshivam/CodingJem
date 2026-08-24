import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const COMMODITIES = ['Wheat','Rice','Maize','Soybean','Cotton','Sugarcane','Potato','Onion','Tomato','Pulses','Groundnut','Mustard'];
const QUALITIES = ['A','B','C','FAQ','Any'];
const empty = { commodity: 'Wheat', quantity: '', pricePerQtl: '', quality: 'Any', location: '', description: '' };

export default function DemandCenter() {
  const [myDemands, setMyDemands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(empty);
  const [msg, setMsg] = useState('');

  const load = () => api.get('/demands/my').then(r => setMyDemands(r.data.demands || [])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      await api.post('/demands', form);
      setShowForm(false); setForm(empty); load();
      setMsg('Demand published successfully!');
      setTimeout(() => setMsg(''), 3000);
    } catch (err) { setMsg(`Error: ${err.message}`); }
  };

  const cancel = async id => {
    if (!window.confirm('Cancel this demand?')) return;
    await api.put(`/demands/${id}`, { status: 'Cancelled' });
    load();
  };

  return (
    <div>
      <div className="page-header">
        <h2>📢 Demand Center</h2>
        <button className="btn btn-primary" onClick={() => { setShowForm(true); setMsg(''); }}>+ Publish Demand</button>
      </div>
      {msg && <div className={`alert ${msg.startsWith('Error') ? 'alert-error' : 'alert-success'}`}>{msg}</div>}

      {showForm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div className="modal">
            <h3>📢 Publish Buying Demand</h3>
            <form onSubmit={handleSubmit}>
              <div className="grid-2">
                <div className="form-group">
                  <label>Commodity *</label>
                  <select value={form.commodity} onChange={e => setForm(f => ({ ...f, commodity: e.target.value }))}>
                    {COMMODITIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Quality Grade</label>
                  <select value={form.quality} onChange={e => setForm(f => ({ ...f, quality: e.target.value }))}>
                    {QUALITIES.map(q => <option key={q}>{q}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label>Quantity Needed (Qtl) *</label>
                  <input type="number" min="1" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label>Max Price (₹/Qtl) *</label>
                  <input type="number" min="1" value={form.pricePerQtl} onChange={e => setForm(f => ({ ...f, pricePerQtl: e.target.value }))} required />
                </div>
              </div>
              <div className="form-group">
                <label>Delivery Location</label>
                <input value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} placeholder="Pune Warehouse, Maharashtra" />
              </div>
              <div className="form-group">
                <label>Additional Requirements</label>
                <textarea rows={2} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Bulk purchase for flour mill, consistent supply preferred..." />
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Publish Demand</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card">
        {loading ? <div className="loading">Loading demands...</div> : myDemands.length === 0 ? (
          <p style={{ color: '#94a3b8', textAlign: 'center', padding: '32px' }}>No demands published yet. Create one to let farmers find you.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Commodity</th><th>Qty (Q)</th><th>Max ₹/Qtl</th><th>Quality</th><th>Location</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {myDemands.map(d => (
                <tr key={d._id}>
                  <td style={{ fontWeight: 600 }}>{d.commodity}</td>
                  <td>{d.quantity}</td>
                  <td style={{ color: '#22c55e', fontWeight: 700 }}>₹{d.pricePerQtl}</td>
                  <td><span className="badge badge-blue">{d.quality}</span></td>
                  <td style={{ color: '#94a3b8', fontSize: '0.82rem' }}>{d.location || '—'}</td>
                  <td><span className={`badge badge-${d.status === 'Active' ? 'green' : 'red'}`}>{d.status}</span></td>
                  <td>
                    {d.status === 'Active' && (
                      <button className="btn btn-danger btn-sm" onClick={() => cancel(d._id)}>Cancel</button>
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
