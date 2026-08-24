import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const COMMODITIES = ['Wheat','Rice','Maize','Soybean','Cotton','Sugarcane','Potato','Onion','Tomato','Pulses','Groundnut','Mustard'];
const empty = { commodity: 'Wheat', market: '', state: '', district: '', minPrice: '', maxPrice: '', modalPrice: '' };

export default function MarketAdmin() {
  const [prices, setPrices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(empty);
  const [msg, setMsg] = useState('');

  const load = () => api.get('/market/prices?limit=60').then(r => setPrices(r.data.prices || [])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      await api.post('/market/prices', form);
      setShowForm(false); setForm(empty); load();
      setMsg('Price entry added!');
      setTimeout(() => setMsg(''), 3000);
    } catch (err) { setMsg(`Error: ${err.message}`); }
  };

  return (
    <div>
      <div className="page-header">
        <h2>📈 Market Price Management</h2>
        <button className="btn btn-primary" onClick={() => { setShowForm(true); setMsg(''); }}>+ Add Price Entry</button>
      </div>
      {msg && <div className={`alert ${msg.startsWith('Error') ? 'alert-error' : 'alert-success'}`}>{msg}</div>}

      {showForm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div className="modal">
            <h3>📈 Add Mandi Price Entry</h3>
            <form onSubmit={handleSubmit}>
              <div className="grid-2">
                <div className="form-group">
                  <label>Commodity *</label>
                  <select value={form.commodity} onChange={e => setForm(f => ({ ...f, commodity: e.target.value }))}>
                    {COMMODITIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Market / Mandi *</label>
                  <input value={form.market} onChange={e => setForm(f => ({ ...f, market: e.target.value }))} placeholder="Ludhiana Mandi" required />
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label>State</label>
                  <input value={form.state} onChange={e => setForm(f => ({ ...f, state: e.target.value }))} placeholder="Punjab" />
                </div>
                <div className="form-group">
                  <label>District</label>
                  <input value={form.district} onChange={e => setForm(f => ({ ...f, district: e.target.value }))} placeholder="Ludhiana" />
                </div>
              </div>
              <div className="grid-3">
                <div className="form-group">
                  <label>Min Price ₹</label>
                  <input type="number" value={form.minPrice} onChange={e => setForm(f => ({ ...f, minPrice: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>Modal Price ₹ *</label>
                  <input type="number" value={form.modalPrice} onChange={e => setForm(f => ({ ...f, modalPrice: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label>Max Price ₹</label>
                  <input type="number" value={form.maxPrice} onChange={e => setForm(f => ({ ...f, maxPrice: e.target.value }))} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add Entry</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card">
        {loading ? <div className="loading">Loading prices...</div> : prices.length === 0 ? (
          <p style={{ color: '#94a3b8', textAlign: 'center', padding: '32px' }}>No price data. Run <code>node src/seed.js</code> in server/ to load demo prices.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Commodity</th><th>Market</th><th>State</th><th>Min ₹</th><th>Modal ₹</th><th>Max ₹</th><th>Source</th><th>Date</th></tr>
            </thead>
            <tbody>
              {prices.map(p => (
                <tr key={p._id}>
                  <td style={{ fontWeight: 600 }}>{p.commodity}</td>
                  <td>{p.market}</td>
                  <td>{p.state}</td>
                  <td>₹{p.minPrice?.toLocaleString('en-IN')}</td>
                  <td style={{ color: '#22c55e', fontWeight: 700 }}>₹{p.modalPrice?.toLocaleString('en-IN')}</td>
                  <td>₹{p.maxPrice?.toLocaleString('en-IN')}</td>
                  <td style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{p.source}</td>
                  <td style={{ color: '#94a3b8' }}>{new Date(p.arrivalDate).toLocaleDateString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
