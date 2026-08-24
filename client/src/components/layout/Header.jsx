import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

const ROLES = ['Farmer', 'FPO', 'Buyer', 'Logistics Provider'];
const AVATARS = ['👨‍🌾','👩‍🌾','🧑‍🌾','🏢','🚛','⚙️','👤','🧑‍💼'];

export default function Header() {
  const { user, logout, updateProfile } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    role: user?.role || 'Farmer',
    state: user?.state || '',
    district: user?.district || '',
    avatarUrl: user?.avatarUrl || '👨‍🌾',
  });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const roleColors = { 'Farmer': '#22c55e', 'FPO': '#60a5fa', 'Buyer': '#fbbf24', 'Logistics Provider': '#a78bfa', 'Admin': '#f87171' };
  const roleColor = roleColors[user?.role] || '#22c55e';

  const openModal = () => {
    setForm({ name: user?.name || '', role: user?.role || 'Farmer', state: user?.state || '', district: user?.district || '', avatarUrl: user?.avatarUrl || '👨‍🌾' });
    setMsg(''); setError('');
    setShowModal(true);
  };

  const handleSave = async e => {
    e.preventDefault();
    setMsg(''); setError('');
    try {
      await updateProfile(form);
      setMsg('Profile updated!');
      setTimeout(() => setShowModal(false), 1200);
    } catch (err) { setError(err.message); }
  };

  return (
    <>
      <header style={{ background: '#111811', borderBottom: '1px solid rgba(34,197,94,0.18)', padding: '0 24px', height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 50, flexShrink: 0 }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '1.8rem' }}>🌾</span>
          <div>
            <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#22c55e', lineHeight: 1 }}>CodingJem</div>
            <div style={{ fontSize: '0.6rem', color: '#94a3b8', letterSpacing: '0.8px', textTransform: 'uppercase' }}>AgriMarket Intelligence</div>
          </div>
        </div>

        {/* User chip + logout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(34,197,94,0.07)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: '20px', padding: '5px 14px', cursor: 'pointer' }}
            onClick={openModal}
          >
            <span style={{ fontSize: '1.2rem' }}>{user?.avatarUrl || '👨‍🌾'}</span>
            <div>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#f1f5f9' }}>{user?.name}</div>
              <div style={{ fontSize: '0.68rem', color: roleColor }}>{user?.role} • {user?.district}, {user?.state}</div>
            </div>
            <span style={{ fontSize: '0.7rem', color: '#94a3b8', marginLeft: '4px' }}>✏️</span>
          </div>
          <button onClick={logout} style={{ background: 'none', border: '1px solid rgba(248,113,113,0.3)', color: '#f87171', padding: '6px 14px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 600 }}>
            Logout
          </button>
        </div>
      </header>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <h3>✏️ Edit Profile</h3>
            {error && <div className="alert alert-error">{error}</div>}
            {msg && <div className="alert alert-success">{msg}</div>}
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label>Display Name <span style={{ color: '#94a3b8', fontWeight: 400 }}>(max 2 changes)</span></label>
                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div className="form-group">
                <label>Avatar</label>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {AVATARS.map(a => (
                    <button key={a} type="button" onClick={() => setForm(f => ({ ...f, avatarUrl: a }))}
                      style={{ fontSize: '1.4rem', background: form.avatarUrl === a ? 'rgba(34,197,94,0.2)' : 'transparent', border: form.avatarUrl === a ? '2px solid #22c55e' : '2px solid transparent', borderRadius: '8px', padding: '4px 8px', cursor: 'pointer' }}>
                      {a}
                    </button>
                  ))}
                </div>
              </div>
              {user?.role !== 'Admin' && (
                <div className="form-group">
                  <label>Role <span style={{ color: '#94a3b8', fontWeight: 400 }}>(max 2 changes)</span></label>
                  <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
                    {ROLES.map(r => <option key={r}>{r}</option>)}
                  </select>
                </div>
              )}
              <div className="grid-2">
                <div className="form-group">
                  <label>State</label>
                  <input value={form.state} onChange={e => setForm(f => ({ ...f, state: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>District</label>
                  <input value={form.district} onChange={e => setForm(f => ({ ...f, district: e.target.value }))} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline">Cancel</button>
                <button type="submit" className="btn btn-primary">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
