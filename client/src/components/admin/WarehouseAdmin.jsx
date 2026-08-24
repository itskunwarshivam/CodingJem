import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const TYPES = ['Cold Storage', 'General', 'Silo', 'Custom'];
const STATUSES = ['Operational', 'Near Full', 'Under Maintenance', 'Closed'];
const empty = { name: '', type: 'General', location: '', state: '', district: '', capacityQtl: '', temperatureC: 'Ambient', humidityPct: '60%', contact: '', wdraRegistrationNo: '', isWdraRegistered: false, ratePerQtlPerMonth: '' };

export default function WarehouseAdmin() {
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(empty);
  const [msg, setMsg] = useState('');

  const load = () => api.get('/warehouses').then(r => setWarehouses(r.data.warehouses || [])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const submit = async e => {
    e.preventDefault();
    try { await api.post('/warehouses', form); setShowForm(false); setForm(empty); load(); setMsg('✅ Warehouse added!'); setTimeout(() => setMsg(''), 3000); }
    catch (err) { setMsg(`Error: ${err.message}`); }
  };

  const updateStatus = async (id, status) => {
    await api.put(`/warehouses/${id}`, { status }); load();
  };

  const del = async id => {
    if (!window.confirm('Remove this warehouse?')) return;
    await api.delete(`/warehouses/${id}`); load();
  };

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  return (
    <div>
      <div className="page-header">
        <h2>🏬 Warehouse Management</h2>
        <button className="btn btn-primary" onClick={() => { setShowForm(true); setMsg(''); }}>+ Add Warehouse</button>
      </div>
      {msg && <div className={`alert ${msg.startsWith('Error') ? 'alert-error' : 'alert-success'}`}>{msg}</div>}

      {showForm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div className="modal" style={{ maxWidth: '560px' }}>
            <h3>🏬 Add Warehouse Facility</h3>
            <form onSubmit={submit}>
              <div className="form-group"><label>Name *</label><input value={form.name} onChange={e => f('name', e.target.value)} required placeholder="Ludhiana Central Warehouse" /></div>
              <div className="grid-2">
                <div className="form-group"><label>Type</label><select value={form.type} onChange={e => f('type', e.target.value)}>{TYPES.map(t => <option key={t}>{t}</option>)}</select></div>
                <div className="form-group"><label>Capacity (Qtl) *</label><input type="number" min="1" value={form.capacityQtl} onChange={e => f('capacityQtl', e.target.value)} required /></div>
              </div>
              <div className="form-group"><label>Location / Address</label><input value={form.location} onChange={e => f('location', e.target.value)} placeholder="GT Road, Ludhiana" /></div>
              <div className="grid-2">
                <div className="form-group"><label>State</label><input value={form.state} onChange={e => f('state', e.target.value)} /></div>
                <div className="form-group"><label>District</label><input value={form.district} onChange={e => f('district', e.target.value)} /></div>
              </div>
              <div className="grid-3">
                <div className="form-group"><label>Temperature</label><input value={form.temperatureC} onChange={e => f('temperatureC', e.target.value)} placeholder="18°C" /></div>
                <div className="form-group"><label>Humidity</label><input value={form.humidityPct} onChange={e => f('humidityPct', e.target.value)} placeholder="65%" /></div>
                <div className="form-group"><label>Rate ₹/Qtl/mo</label><input type="number" value={form.ratePerQtlPerMonth} onChange={e => f('ratePerQtlPerMonth', e.target.value)} /></div>
              </div>
              <div className="grid-2">
                <div className="form-group"><label>Contact</label><input value={form.contact} onChange={e => f('contact', e.target.value)} /></div>
                <div className="form-group"><label>WDRA Reg No.</label><input value={form.wdraRegistrationNo} onChange={e => f('wdraRegistrationNo', e.target.value)} /></div>
              </div>
              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.isWdraRegistered} onChange={e => f('isWdraRegistered', e.target.checked)} style={{ width: 'auto' }} />
                  WDRA Registered (e-NWR eligible)
                </label>
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add Warehouse</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card">
        {loading ? <div className="loading">Loading warehouses...</div> : warehouses.length === 0 ? (
          <p style={{ color: '#94a3b8', textAlign: 'center', padding: '32px' }}>No warehouses yet. Add WDRA-registered facilities.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Name</th><th>Type</th><th>Location</th><th>Capacity</th><th>Used</th><th>Rate</th><th>WDRA</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {warehouses.map(w => (
                <tr key={w._id}>
                  <td style={{ fontWeight: 600 }}>{w.name}</td>
                  <td style={{ fontSize: '0.82rem', color: '#94a3b8' }}>{w.type}</td>
                  <td style={{ fontSize: '0.82rem', color: '#94a3b8' }}>{w.district}, {w.state}</td>
                  <td>{w.capacityQtl.toLocaleString('en-IN')} Q</td>
                  <td>{w.usedQtl.toLocaleString('en-IN')} Q</td>
                  <td>₹{w.ratePerQtlPerMonth}/Q/mo</td>
                  <td>{w.isWdraRegistered ? <span className="badge badge-green">✅ WDRA</span> : <span className="badge badge-yellow">Non-WDRA</span>}</td>
                  <td>
                    <select style={{ width: 'auto', padding: '3px 6px', fontSize: '0.78rem' }} value={w.status} onChange={e => updateStatus(w._id, e.target.value)}>
                      {STATUSES.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                  <td><button className="btn btn-danger btn-sm" onClick={() => del(w._id)}>🗑️</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
