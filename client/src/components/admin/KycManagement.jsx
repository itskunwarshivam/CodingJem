import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const roleColors = { Farmer: '#22c55e', FPO: '#60a5fa', Buyer: '#fbbf24', 'Logistics Provider': '#a78bfa', Admin: '#f87171' };
const approvalColor = { Approved: 'green', Pending: 'yellow', Rejected: 'red' };
const suspensionColor = { Active: 'green', Suspended: 'yellow', Banned: 'red' };

export default function KycManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [search, setSearch] = useState('');
  const [suspendModal, setSuspendModal] = useState(null);
  const [suspendForm, setSuspendForm] = useState({ type: 'Suspended', reason: '' });

  const load = () => api.get('/users?limit=100').then(r => setUsers(r.data.users || [])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const flash = m => { setMsg(m); setTimeout(() => setMsg(''), 4000); };

  const toggleVerify = async (id, current) => {
    try { await api.put(`/users/${id}/verify`, { isVerified: !current }); load(); flash(`KYC ${!current ? 'verified ✅' : 'unverified'}`); }
    catch (err) { flash(`Error: ${err.message}`); }
  };

  const unsuspend = async id => {
    try { await api.put(`/users/${id}/unsuspend`); load(); flash('User reinstated ✅'); }
    catch (err) { flash(`Error: ${err.message}`); }
  };

  const submitSuspend = async () => {
    try { await api.put(`/users/${suspendModal._id}/suspend`, suspendForm); setSuspendModal(null); load(); flash(`User ${suspendForm.type.toLowerCase()} 🚫`); }
    catch (err) { flash(`Error: ${err.message}`); }
  };

  const deleteUser = async id => {
    if (!window.confirm('Permanently delete this user?')) return;
    await api.delete(`/users/${id}`);
    setUsers(u => u.filter(x => x._id !== id));
  };

  const filtered = users.filter(u =>
    !search ||
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    (u.email || '').toLowerCase().includes(search.toLowerCase()) ||
    u.role.toLowerCase().includes(search.toLowerCase()) ||
    u.approvalStatus?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <h2>🪪 KYC & User Management</h2>
        <input style={{ width: '230px' }} placeholder="Search name / email / role / status..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      {msg && <div className={`alert ${msg.startsWith('Error') ? 'alert-error' : 'alert-success'}`}>{msg}</div>}

      {suspendModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setSuspendModal(null)}>
          <div className="modal">
            <h3>🚫 Suspend / Ban — {suspendModal.name}</h3>
            <div className="form-group">
              <label>Action</label>
              <select value={suspendForm.type} onChange={e => setSuspendForm(f => ({ ...f, type: e.target.value }))}>
                <option value="Suspended">Suspend (temporary)</option>
                <option value="Banned">Ban (permanent)</option>
              </select>
            </div>
            <div className="form-group">
              <label>Reason *</label>
              <textarea rows={2} value={suspendForm.reason} onChange={e => setSuspendForm(f => ({ ...f, reason: e.target.value }))} placeholder="Fraudulent activity, policy violation..." />
            </div>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
              <button className="btn btn-outline" onClick={() => setSuspendModal(null)}>Cancel</button>
              <button className="btn btn-danger" disabled={!suspendForm.reason.trim()} onClick={submitSuspend}>Confirm</button>
            </div>
          </div>
        </div>
      )}

      <div className="card">
        {loading ? <div className="loading">Loading users...</div> : (
          <>
            <p style={{ color: '#94a3b8', fontSize: '0.83rem', marginBottom: '14px' }}>{filtered.length} of {users.length} users</p>
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr><th>User</th><th>Role</th><th>Mobile / Email</th><th>Location</th><th>KYC Docs</th><th>Approval</th><th>Account</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {filtered.map(u => (
                    <tr key={u._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '1.2rem' }}>{u.avatarUrl || '👤'}</span>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '0.87rem' }}>{u.name}</div>
                            {u.aadhaarLast4 && <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Aadhaar ****{u.aadhaarLast4}</div>}
                            {u.panNumber && <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>PAN {u.panNumber}</div>}
                          </div>
                        </div>
                      </td>
                      <td><span style={{ color: roleColors[u.role] || '#94a3b8', fontWeight: 700, fontSize: '0.82rem' }}>{u.role}</span></td>
                      <td style={{ fontSize: '0.8rem' }}>
                        <div>{u.mobile}</div>
                        <div style={{ color: '#94a3b8' }}>{u.email || '—'}</div>
                      </td>
                      <td style={{ color: '#94a3b8', fontSize: '0.82rem' }}>{u.district}, {u.state}</td>
                      <td>
                        <span className={`badge badge-${u.isVerified ? 'green' : 'yellow'}`}>{u.isVerified ? '✅ Verified' : '⏳ Pending'}</span>
                      </td>
                      <td><span className={`badge badge-${approvalColor[u.approvalStatus] || 'yellow'}`}>{u.approvalStatus}</span></td>
                      <td><span className={`badge badge-${suspensionColor[u.suspensionStatus] || 'green'}`}>{u.suspensionStatus}</span></td>
                      <td>
                        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                          <button className={`btn btn-sm ${u.isVerified ? 'btn-outline' : 'btn-primary'}`} onClick={() => toggleVerify(u._id, u.isVerified)}>
                            {u.isVerified ? 'Unverify KYC' : '✅ Verify KYC'}
                          </button>
                          {u.suspensionStatus === 'Active'
                            ? <button className="btn btn-danger btn-sm" onClick={() => { setSuspendModal(u); setSuspendForm({ type: 'Suspended', reason: '' }); }}>🚫 Suspend</button>
                            : <button className="btn btn-outline btn-sm" onClick={() => unsuspend(u._id)}>🔓 Reinstate</button>
                          }
                          {u.role !== 'Admin' && <button className="btn btn-danger btn-sm" onClick={() => deleteUser(u._id)}>🗑️</button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
