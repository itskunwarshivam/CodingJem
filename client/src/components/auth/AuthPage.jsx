import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

const STATES = ['Andhra Pradesh','Assam','Bihar','Chhattisgarh','Delhi','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Odisha','Punjab','Rajasthan','Tamil Nadu','Telangana','Uttar Pradesh','Uttarakhand','West Bengal'];
const ROLES = ['Farmer', 'FPO', 'Buyer', 'Logistics Provider'];
const COMMODITIES = ['Wheat','Rice','Maize','Soybean','Cotton','Sugarcane','Potato','Onion','Tomato','Pulses','Groundnut','Mustard'];

const emptyForm = { email: '', password: '', name: '', mobile: '', role: 'Farmer', state: '', district: '', commodity: 'Wheat', aadhaarLast4: '', panNumber: '' };

export default function AuthPage() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [pendingMsg, setPendingMsg] = useState(''); // post-registration state

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      if (mode === 'login') {
        await login({ email: form.email, password: form.password });
      } else {
        const result = await register(form);
        if (result.pendingApproval) {
          setPendingMsg(result.message || 'Account created! Pending admin approval.');
        }
      }
    } catch (err) {
      // Check if the error is from server response
      const data = err?.response?.data || {};
      if (data.approvalStatus === 'Pending') {
        setError('⏳ Your account is pending admin approval. Please wait for verification.');
      } else if (data.approvalStatus === 'Rejected') {
        setError(`❌ Registration rejected: ${data.approvalNote || 'Please contact support.'}`);
      } else if (data.suspensionStatus === 'Suspended') {
        setError(`🚫 Account suspended: ${data.error}`);
      } else if (data.suspensionStatus === 'Banned') {
        setError('⛔ Your account has been permanently banned from CodingJem.');
      } else {
  setError(
    err?.response?.data?.error ||
    err?.response?.data?.message ||
    err?.message ||
    'Login failed. Please check your email and password.'
  );
}
    } finally { setLoading(false); }
  };

  // Pending approval screen
  if (pendingMsg) {
    return (
      <div style={{ minHeight: '100vh', background: '#0a0f0a', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
        <div style={{ width: '100%', maxWidth: '480px', textAlign: 'center' }}>
          <div style={{ fontSize: '4rem', marginBottom: '16px' }}>⏳</div>
          <h2 style={{ color: '#22c55e', fontSize: '1.5rem', fontWeight: 800, marginBottom: '12px' }}>Registration Submitted!</h2>
          <div className="card" style={{ textAlign: 'left', marginBottom: '20px' }}>
            <p style={{ color: '#f1f5f9', lineHeight: 1.7, fontSize: '0.95rem' }}>{pendingMsg}</p>
            <div style={{ marginTop: '16px', padding: '12px', background: 'rgba(34,197,94,0.07)', borderRadius: '8px', fontSize: '0.85rem', color: '#94a3b8' }}>
              <strong style={{ color: '#22c55e' }}>What happens next?</strong>
              <ol style={{ marginTop: '8px', paddingLeft: '16px', lineHeight: 1.9 }}>
                <li>CodingJem admin reviews your details</li>
                <li>Your Aadhaar/PAN info is verified</li>
                <li>Once approved, you can login and access the platform</li>
              </ol>
            </div>
          </div>
          <button className="btn btn-outline" onClick={() => { setPendingMsg(''); setMode('login'); setForm(emptyForm); }}>
            ← Back to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0a0f0a', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div style={{ width: '100%', maxWidth: '460px' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ fontSize: '3rem', marginBottom: '8px' }}>🌾</div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#22c55e', marginBottom: '4px' }}>CodingJem</h1>
          <p style={{ color: '#94a3b8', fontSize: '0.88rem' }}>AgriMarket Intelligence & Buyer Linkage Platform</p>
        </div>

        <div className="card">
          {/* Tabs */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
            {['login', 'register'].map(m => (
              <button key={m} onClick={() => { setMode(m); setError(''); }}
                style={{ flex: 1, padding: '10px', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer',
                  background: mode === m ? '#22c55e' : 'rgba(255,255,255,0.05)', color: mode === m ? '#000' : '#94a3b8', transition: 'all 0.2s' }}>
                {m === 'login' ? '🔑 Login' : '📝 Register'}
              </button>
            ))}
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <>
                <div className="form-group">
                  <label>Full Name *</label>
                  <input name="name" value={form.name} onChange={handleChange} placeholder="Rajesh Kumar" required />
                </div>
                <div className="form-group">
                  <label>Mobile *</label>
                  <input name="mobile" value={form.mobile} onChange={handleChange} placeholder="9876543210" required />
                </div>
                <div className="form-group">
                  <label>Role *</label>
                  <select name="role" value={form.role} onChange={handleChange}>
                    {ROLES.map(r => <option key={r}>{r}</option>)}
                  </select>
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label>State *</label>
                    <select name="state" value={form.state} onChange={handleChange} required>
                      <option value="">Select state</option>
                      {STATES.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>District *</label>
                    <input name="district" value={form.district} onChange={handleChange} placeholder="Ludhiana" required />
                  </div>
                </div>
                <div className="form-group">
                  <label>Primary Commodity</label>
                  <select name="commodity" value={form.commodity} onChange={handleChange}>
                    {COMMODITIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label>Aadhaar Last 4 digits</label>
                    <input name="aadhaarLast4" value={form.aadhaarLast4} onChange={handleChange} maxLength={4} placeholder="XXXX" />
                  </div>
                  <div className="form-group">
                    <label>PAN Number</label>
                    <input name="panNumber" value={form.panNumber} onChange={handleChange} placeholder="ABCDE1234F" style={{ textTransform: 'uppercase' }} />
                  </div>
                </div>
                <div className="alert" style={{ background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.2)', color: '#fbbf24', marginBottom: '14px', fontSize: '0.82rem' }}>
                  ⏳ New registrations require admin approval before you can log in. This ensures platform security.
                </div>
              </>
            )}
            <div className="form-group">
              <label>Email</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="rajesh@codingjem.in" />
            </div>
            <div className="form-group">
              <label>Password *</label>
              <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="••••••" required />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px' }} disabled={loading}>
              {loading ? 'Please wait...' : (mode === 'login' ? '🚀 Login' : '✅ Submit for Approval')}
            </button>
          </form>


        </div>

        <p style={{ textAlign: 'center', marginTop: '20px', color: '#4b5563', fontSize: '0.75rem' }}>
          Powered by CodingJem — Empowering India's Farmers 🌾
        </p>
      </div>
    </div>
  );
}
