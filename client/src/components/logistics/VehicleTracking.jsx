import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const statusColor = { Pending: 'yellow', Loading: 'yellow', 'En Route': 'blue', Delivered: 'green', Failed: 'red', Cancelled: 'red' };

export default function VehicleTracking() {
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ vehicleNo: '', driverName: '', driverMobile: '', commodity: '', quantityQtl: '', fromLocation: '', toLocation: '', eta: '' });

  const load = () => api.get('/shipments').then(r => setShipments(r.data.shipments || [])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/shipments/${id}`, { status });
      setMsg(`Updated → ${status}`);
      load();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) { setMsg(`Error: ${err.message}`); }
  };

  const createShipment = async e => {
    e.preventDefault();
    try {
      await api.post('/shipments', form);
      setShowForm(false);
      setForm({ vehicleNo: '', driverName: '', driverMobile: '', commodity: '', quantityQtl: '', fromLocation: '', toLocation: '', eta: '' });
      load();
      setMsg('Shipment created!');
      setTimeout(() => setMsg(''), 3000);
    } catch (err) { setMsg(`Error: ${err.message}`); }
  };

  const STATUSES = ['Pending', 'Loading', 'En Route', 'Delivered', 'Failed', 'Cancelled'];

  return (
    <div>
      <div className="page-header">
        <h2>📍 Vehicle Tracking</h2>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ New Shipment</button>
      </div>
      {msg && <div className={`alert ${msg.startsWith('Error') ? 'alert-error' : 'alert-success'}`}>{msg}</div>}

      {showForm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div className="modal">
            <h3>🚛 Create Shipment</h3>
            <form onSubmit={createShipment}>
              <div className="grid-2">
                <div className="form-group"><label>Vehicle No *</label><input value={form.vehicleNo} onChange={e => setForm(f => ({ ...f, vehicleNo: e.target.value }))} placeholder="PB10AB1234" required /></div>
                <div className="form-group"><label>Driver Name *</label><input value={form.driverName} onChange={e => setForm(f => ({ ...f, driverName: e.target.value }))} placeholder="Sukhwinder Singh" required /></div>
              </div>
              <div className="grid-2">
                <div className="form-group"><label>Driver Mobile</label><input value={form.driverMobile} onChange={e => setForm(f => ({ ...f, driverMobile: e.target.value }))} /></div>
                <div className="form-group"><label>Commodity</label><input value={form.commodity} onChange={e => setForm(f => ({ ...f, commodity: e.target.value }))} placeholder="Wheat" /></div>
              </div>
              <div className="grid-2">
                <div className="form-group"><label>From</label><input value={form.fromLocation} onChange={e => setForm(f => ({ ...f, fromLocation: e.target.value }))} placeholder="Ludhiana" /></div>
                <div className="form-group"><label>To</label><input value={form.toLocation} onChange={e => setForm(f => ({ ...f, toLocation: e.target.value }))} placeholder="Pune" /></div>
              </div>
              <div className="grid-2">
                <div className="form-group"><label>Qty (Qtl)</label><input type="number" value={form.quantityQtl} onChange={e => setForm(f => ({ ...f, quantityQtl: e.target.value }))} /></div>
                <div className="form-group"><label>ETA Date</label><input type="date" value={form.eta} onChange={e => setForm(f => ({ ...f, eta: e.target.value }))} /></div>
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? <div className="loading">Loading shipments...</div> : shipments.length === 0 ? (
        <div className="card">
          <p style={{ color: '#94a3b8', textAlign: 'center', padding: '32px' }}>No shipments yet. Create one using the button above.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {shipments.map(s => (
            <div key={s._id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>🚛 {s.vehicleNo || 'Vehicle'}</div>
                  <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '2px' }}>
                    <code style={{ color: '#60a5fa' }}>{s.shipmentId}</code> • Driver: {s.driverName || '—'}
                    {s.driverMobile && <span style={{ marginLeft: '8px' }}>📞 {s.driverMobile}</span>}
                  </div>
                </div>
                <span className={`badge badge-${statusColor[s.status] || 'yellow'}`}>{s.status}</span>
              </div>

              <div style={{ display: 'flex', gap: '24px', marginBottom: '12px', flexWrap: 'wrap' }}>
                {[
                  ['Cargo', s.commodity || '—'],
                  ['Qty', s.quantityQtl ? `${s.quantityQtl} Qtl` : '—'],
                  ['From', s.fromLocation || '—'],
                  ['To', s.toLocation || '—'],
                  ['ETA', s.eta ? new Date(s.eta).toLocaleDateString('en-IN') : '—'],
                  ['Farmer', s.farmerId?.name || '—'],
                  ['Buyer', s.buyerId?.name || '—'],
                ].map(([k, v]) => (
                  <div key={k}>
                    <div style={{ fontSize: '0.65rem', color: '#94a3b8', textTransform: 'uppercase' }}>{k}</div>
                    <div style={{ fontSize: '0.87rem', fontWeight: 600 }}>{v}</div>
                  </div>
                ))}
              </div>

              <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: '4px', overflow: 'hidden', height: '7px' }}>
                <div style={{ width: `${s.progressPercent || 0}%`, background: s.progressPercent === 100 ? '#22c55e' : '#60a5fa', height: '100%', borderRadius: '4px', transition: 'width 0.5s' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{s.progressPercent || 0}% complete</span>
                <select
                  style={{ width: 'auto', padding: '4px 8px', fontSize: '0.8rem' }}
                  value={s.status}
                  onChange={e => updateStatus(s._id, e.target.value)}
                >
                  {STATUSES.map(st => <option key={st}>{st}</option>)}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
