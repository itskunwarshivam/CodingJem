import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const ROLES = ['Farmer', 'FPO', 'Buyer', 'Logistics Provider'];
const roleIcon = { Farmer: '👨‍🌾', FPO: '🏘️', Buyer: '🏢', 'Logistics Provider': '🚛', Admin: '⚙️' };
const roleColor = { Farmer: '#22c55e', FPO: '#60a5fa', Buyer: '#fbbf24', 'Logistics Provider': '#a78bfa' };

export default function ApprovalCenter() {
  const [data, setData] = useState({ byRole: {}, total: 0 });
  const [activeRole, setActiveRole] = useState('All');
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [rejectModal, setRejectModal] = useState(null);
  const [rejectNote, setRejectNote] = useState('');

  const load = () => {
    api.get('/users/pending')
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const flash = m => { setMsg(m); setTimeout(() => setMsg(''), 4000); };

  const approve = async u => {
    try {
      await api.put(`/users/${u._id}/approve`);
      flash(`✅ ${u.name} approved!`);
      load();
    } catch (err) { flash(`Error: ${err.message}`); }
  };

  const reject = async () => {
    if (!rejectNote.trim()) return;
    try {
      await api.put(`/users/${rejectModal._id}/reject`, { note: rejectNote });
      flash(`❌ ${rejectModal.name} rejected.`);
      setRejectModal(null); setRejectNote('');
      load();
    } catch (err) { flash(`Error: ${err.message}`); }
  };

  const displayed = activeRole === 'All'
    ? (data.users || [])
    : (data.byRole?.[activeRole] || []);

  return (
    <div>
      <div className="page-header">
        <h2>🪪 Approval Center</h2>
        <span style={{ color: data.total > 0 ? '#fbbf24' : '#22c55e', fontWeight: 700 }}>
          {data.total} pending
        </span>
      </div>
      {msg && <div className={`alert ${msg.startsWith('Error') ? 'alert-error' : 'alert-success'}`}>{msg}</div>}

      {/* Role tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {['All', ...ROLES].map(r => {
          const count = r === 'All' ? data.total : (data.byRole?.[r]?.length || 0);
          return (
            <button key={r} onClick={() => setActiveRole(r)}
              style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '7px 16px', border: 'none', borderRadius: '20px', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem', transition: 'all 0.2s',
                background: activeRole === r ? (r === 'All' ? '#22c55e' : roleColor[r] || '#22c55e') : 'rgba(255,255,255,0.07)',
                color: activeRole === r ? (r === 'All' ? '#000' : '#000') : '#94a3b8',
              }}>
              {r !== 'All' && <span>{roleIcon[r]}</span>}
              {r}
              {count > 0 && (
                <span style={{ background: activeRole === r ? 'rgba(0,0,0,0.2)' : '#fbbf24', color: activeRole === r ? '#fff' : '#000', borderRadius: '10px', padding: '1px 7px', fontSize: '0.75rem', fontWeight: 800 }}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="card">
        {loading ? <div className="loading">Loading pending approvals...</div> : displayed.length === 0 ? (
          <p style={{ color: '#22c55e', textAlign: 'center', padding: '40px', fontSize: '1rem' }}>
            ✅ No pending approvals{activeRole !== 'All' ? ` for ${activeRole}s` : ''}.
          </p>
        ) : (
          <table>
            <thead>
              <tr><th>Avatar</th><th>Name</th><th>Role</th><th>Email / Mobile</th><th>Location</th><th>KYC Info</th><th>Submitted</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {displayed.map(u => (
                <tr key={u._id}>
                  <td style={{ fontSize: '1.4rem' }}>{u.avatarUrl || roleIcon[u.role] || '👤'}</td>
                  <td style={{ fontWeight: 700 }}>{u.name}</td>
                  <td><span style={{ color: roleColor[u.role] || '#94a3b8', fontWeight: 700, fontSize: '0.82rem' }}>{u.role}</span></td>
                  <td style={{ fontSize: '0.82rem' }}>
                    <div>{u.email || '—'}</div>
                    <div style={{ color: '#94a3b8' }}>{u.mobile}</div>
                  </td>
                  <td style={{ color: '#94a3b8', fontSize: '0.82rem' }}>{u.district}, {u.state}</td>
                  <td style={{ fontSize: '0.78rem' }}>
                    {u.aadhaarLast4 && <div>Aadhaar: ****{u.aadhaarLast4}</div>}
                    {u.panNumber && <div>PAN: {u.panNumber}</div>}
                    {!u.aadhaarLast4 && !u.panNumber && <span style={{ color: '#94a3b8' }}>—</span>}
                  </td>
                  <td style={{ color: '#94a3b8', fontSize: '0.8rem' }}>
                    {new Date(u.createdAt).toLocaleDateString('en-IN')}<br />
                    <span style={{ fontSize: '0.72rem' }}>{new Date(u.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button className="btn btn-primary btn-sm" onClick={() => approve(u)}>✅ Approve</button>
                      <button className="btn btn-danger btn-sm" onClick={() => { setRejectModal(u); setRejectNote(''); }}>❌ Reject</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Reject modal */}
      {rejectModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setRejectModal(null)}>
          <div className="modal">
            <h3>❌ Reject — {rejectModal.name}</h3>
            <p style={{ color: '#94a3b8', marginBottom: '16px', fontSize: '0.87rem' }}>
              This user will be notified with your reason and will not be able to log in.
            </p>
            <div className="form-group">
              <label>Rejection Reason *</label>
              <textarea rows={3} value={rejectNote} onChange={e => setRejectNote(e.target.value)}
                placeholder="e.g. Invalid Aadhaar number, incomplete details, suspected duplicate account..." />
            </div>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
              <button className="btn btn-outline" onClick={() => setRejectModal(null)}>Cancel</button>
              <button className="btn btn-danger" disabled={!rejectNote.trim()} onClick={reject}>Submit Rejection</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
