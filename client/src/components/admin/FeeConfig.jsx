import React, { useEffect, useState } from 'react';
import api from '../../services/api';

export default function FeeConfig() {
  const [config, setConfig] = useState(null);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const load = () => api.get('/admin/config').then(r => { setConfig(r.data.config); setForm(r.data.config); }).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const save = async e => {
    e.preventDefault(); setSaving(true); setMsg('');
    try {
      const res = await api.put('/admin/config', form);
      setConfig(res.data.config); setForm(res.data.config);
      setMsg('✅ Configuration saved successfully!');
      setTimeout(() => setMsg(''), 3000);
    } catch (err) { setMsg(`Error: ${err.message}`); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="loading">Loading config...</div>;

  const field = (key, label, suffix = '', min = 0, max = 100, step = '0.1', hint = '') => (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{label}</div>
      {hint && <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>{hint}</div>}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <input
          type="number" min={min} max={max} step={step}
          value={form[key] ?? ''}
          onChange={e => setForm(f => ({ ...f, [key]: parseFloat(e.target.value) || 0 }))}
          style={{ width: '120px' }}
        />
        <span style={{ color: '#94a3b8', fontSize: '0.9rem' }}>{suffix}</span>
      </div>
      <div style={{ fontSize: '0.75rem', color: '#22c55e' }}>
        Current saved: <strong>{config[key]}{suffix}</strong>
      </div>
    </div>
  );

  return (
    <div>
      <div className="page-header"><h2>💸 Platform Fee Configuration</h2></div>
      {msg && <div className={`alert ${msg.startsWith('Error') ? 'alert-error' : 'alert-success'}`}>{msg}</div>}

      <form onSubmit={save}>
        <div className="grid-3" style={{ marginBottom: '20px' }}>
          {field('commissionPct', '📊 Platform Commission', '%', 0, 20, '0.1', 'Charged as % of each transaction value')}
          {field('escrowFeePct', '🔒 Escrow Holding Fee', '%', 0, 5, '0.1', 'Fee for holding funds in escrow during delivery')}
          {field('logisticsFeePct', '🚚 Logistics Commission', '%', 0, 10, '0.1', 'Platform cut from each logistics booking')}
        </div>
        <div className="grid-3" style={{ marginBottom: '20px' }}>
          {field('minTradeValueINR', '₹ Min Trade Value', ' ₹', 0, 1000000, '100', 'Minimum trade value to require escrow')}
          {field('lotExpiryDays', '📅 Lot Expiry (days)', ' days', 1, 365, '1', 'Auto-expire listed lots after this many days')}
          {field('maxRoleChanges', '🔄 Max Role Changes', ' times', 1, 10, '1', 'How many times a user can change their role')}
        </div>

        {/* Maintenance mode */}
        <div className="card" style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontWeight: 700 }}>🚧 Maintenance Mode</div>
              <div style={{ color: '#94a3b8', fontSize: '0.82rem', marginTop: '4px' }}>When enabled, all users see a maintenance message and cannot trade</div>
            </div>
            <button
              type="button"
              className={`btn ${form.maintenanceMode ? 'btn-danger' : 'btn-outline'}`}
              onClick={() => setForm(f => ({ ...f, maintenanceMode: !f.maintenanceMode }))}
            >
              {form.maintenanceMode ? '🔴 ON — Click to Disable' : '⚫ OFF — Click to Enable'}
            </button>
          </div>
          {form.maintenanceMode && (
            <div className="form-group" style={{ marginTop: '14px' }}>
              <label>Maintenance Message</label>
              <input value={form.maintenanceMessage || ''} onChange={e => setForm(f => ({ ...f, maintenanceMessage: e.target.value }))} />
            </div>
          )}
        </div>

        <button type="submit" className="btn btn-primary" disabled={saving} style={{ padding: '12px 32px' }}>
          {saving ? 'Saving...' : '💾 Save Configuration'}
        </button>
      </form>
    </div>
  );
}
