import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const actionIcon = {
  USER_APPROVED: '✅', USER_REJECTED: '❌', USER_SUSPENDED: '🚫', USER_UNSUSPENDED: '🔓',
  USER_BANNED: '⛔', USER_DELETED: '🗑️', KYC_VERIFIED: '🪪', KYC_REJECTED: '📋',
  DISPUTE_RESOLVED: '⚖️', ANNOUNCEMENT_POSTED: '📢', FEE_UPDATED: '💸',
  LOT_DELETED: '🌾', FRAUD_ALERT_DISMISSED: '🚨', ADMIN_LOGIN: '🔐',
};
const actionColor = {
  USER_APPROVED: 'green', USER_REJECTED: 'red', USER_SUSPENDED: 'red', USER_BANNED: 'red',
  USER_UNSUSPENDED: 'green', KYC_VERIFIED: 'green', DISPUTE_RESOLVED: 'blue',
  ANNOUNCEMENT_POSTED: 'blue', FEE_UPDATED: 'yellow',
};

export default function AuditLog() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/audit-log?limit=100')
      .then(r => { setLogs(r.data.logs || []); setTotal(r.data.total || 0); })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="page-header">
        <h2>📋 Audit Log</h2>
        <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>{total} total events</span>
      </div>

      <div className="card">
        {loading ? <div className="loading">Loading audit log...</div> : logs.length === 0 ? (
          <p style={{ color: '#94a3b8', textAlign: 'center', padding: '32px' }}>No admin actions logged yet. Actions appear here as admins approve, reject, and manage users.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Event</th><th>Action</th><th>Performed By</th><th>Target User</th><th>Details</th><th>Time</th></tr>
            </thead>
            <tbody>
              {logs.map(l => (
                <tr key={l._id}>
                  <td style={{ fontSize: '1.2rem' }}>{actionIcon[l.action] || '📝'}</td>
                  <td>
                    <span className={`badge badge-${actionColor[l.action] || 'blue'}`} style={{ fontSize: '0.72rem' }}>
                      {l.action.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td style={{ fontWeight: 600, fontSize: '0.87rem' }}>{l.performedByName || '—'}</td>
                  <td style={{ color: '#94a3b8', fontSize: '0.87rem' }}>{l.targetUserName || '—'}</td>
                  <td style={{ color: '#94a3b8', fontSize: '0.8rem', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{l.details || '—'}</td>
                  <td style={{ color: '#94a3b8', fontSize: '0.78rem', whiteSpace: 'nowrap' }}>
                    {new Date(l.createdAt).toLocaleDateString('en-IN')}<br />
                    {new Date(l.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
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
