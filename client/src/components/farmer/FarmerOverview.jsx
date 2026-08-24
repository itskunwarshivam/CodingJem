import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const fmt = n => n != null ? Number(n).toLocaleString('en-IN') : '—';
const toKg = n => n != null ? (Number(n) / 100).toFixed(2) : '—';

const QuickBtn = ({ icon, label, onClick, color = '#22c55e' }) => (
  <button onClick={onClick} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', padding: '14px 12px', borderRadius: '12px', background: `rgba(${color === '#22c55e' ? '34,197,94' : color === '#60a5fa' ? '96,165,250' : color === '#f59e0b' ? '245,158,11' : '168,85,247'},0.1)`, border: `1px solid rgba(${color === '#22c55e' ? '34,197,94' : color === '#60a5fa' ? '96,165,250' : color === '#f59e0b' ? '245,158,11' : '168,85,247'},0.2)`, cursor: 'pointer', flex: 1, minWidth: '80px', transition: 'all 0.2s' }}
    onMouseOver={e => e.currentTarget.style.transform = 'translateY(-2px)'}
    onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}
  >
    <span style={{ fontSize: '1.5rem' }}>{icon}</span>
    <span style={{ fontSize: '0.72rem', color: '#cbd5e1', fontWeight: 600, textAlign: 'center' }}>{label}</span>
  </button>
);

export default function FarmerOverview({ onNav }) {
  const { user } = useAuth();
  const [stats, setStats] = useState({ lots: [], offers: [], transactions: [], prices: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/lots/my').catch(() => ({ data: { lots: [] } })),
      api.get('/offers/received').catch(() => ({ data: { offers: [] } })),
      api.get('/transactions').catch(() => ({ data: { transactions: [] } })),
      api.get('/market/prices?limit=6').catch(() => ({ data: { prices: [] } })),
      api.get('/admin/announcements').catch(() => ({ data: { announcements: [] } })),
    ]).then(([l, o, t, m, a]) => {
      setStats({ lots: l.data.lots || [], offers: o.data.offers || [], transactions: t.data.transactions || [], prices: m.data.prices || [], announcements: a.data.announcements || [] });
    }).finally(() => setLoading(false));
  }, []);

  const activeLots = stats.lots.filter(l => l.status === 'Listed');
  const pendingOffers = stats.offers.filter(o => o.status === 'Pending');
  const inTransit = stats.transactions.filter(t => t.deliveryStatus === 'In Transit');
  const cropValue = activeLots.reduce((s, l) => s + (l.quantity * l.expectedPrice / 100), 0);
  const revenue = stats.transactions.filter(t => t.status === 'Released').reduce((s, t) => s + (t.amount || 0), 0);

  if (loading) return <div className="loading">⏳ Loading your dashboard...</div>;

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div>
      {/* Welcome Banner */}
      <div style={{ background: 'linear-gradient(135deg, rgba(34,197,94,0.12) 0%, rgba(21,128,61,0.08) 100%)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: '16px', padding: '20px 24px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#f1f5f9' }}>
            {greeting()}, {user?.name?.split(' ')[0]} 👋
          </div>
          <div style={{ color: '#94a3b8', fontSize: '0.85rem', marginTop: '4px' }}>
            📍 {user?.district}, {user?.state} &nbsp;|&nbsp; 🌾 {user?.commodity}
          </div>
        </div>
        <div style={{ fontSize: '0.78rem', color: '#4b5563', textAlign: 'right' }}>
          <div style={{ color: '#22c55e', fontWeight: 700 }}>CodingJem AgriMarket</div>
          <div>From Market Price to Market Access</div>
        </div>
      </div>

      {/* Active Announcement */}
      {stats.announcements?.[0] && (
        <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: '10px', padding: '10px 16px', marginBottom: '20px', display: 'flex', gap: '10px', alignItems: 'center' }}>
          <span style={{ fontSize: '1.1rem' }}>📢</span>
          <div>
            <span style={{ fontWeight: 700, color: '#f59e0b', fontSize: '0.85rem' }}>{stats.announcements[0].title}</span>
            <span style={{ color: '#94a3b8', fontSize: '0.82rem', marginLeft: '8px' }}>{stats.announcements[0].body}</span>
          </div>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid-3" style={{ marginBottom: '24px' }}>
        <div className="stat-card" style={{ borderColor: 'rgba(34,197,94,0.2)' }}>
          <div className="stat-label">💰 Active Crop Value</div>
          <div className="stat-value">₹{fmt(Math.round(cropValue))}</div>
          <div style={{ color: '#94a3b8', fontSize: '0.75rem', marginTop: '4px' }}>From {activeLots.length} active {activeLots.length === 1 ? 'lot' : 'lots'}</div>
        </div>
        <div className="stat-card" style={{ borderColor: 'rgba(96,165,250,0.2)' }}>
          <div className="stat-label">📦 Active Listings</div>
          <div className="stat-value" style={{ color: '#60a5fa' }}>{activeLots.length}</div>
          <div style={{ color: '#94a3b8', fontSize: '0.75rem', marginTop: '4px' }}>{stats.lots.filter(l => l.status === 'Sold').length} sold this season</div>
        </div>
        <div className="stat-card" style={{ borderColor: 'rgba(168,85,247,0.2)' }}>
          <div className="stat-label">🤝 Buyer Offers</div>
          <div className="stat-value" style={{ color: '#a855f7' }}>{pendingOffers.length}</div>
          <div style={{ color: '#94a3b8', fontSize: '0.75rem', marginTop: '4px' }}>{stats.offers.filter(o => o.status === 'Accepted').length} accepted total</div>
        </div>
        <div className="stat-card" style={{ borderColor: 'rgba(245,158,11,0.2)' }}>
          <div className="stat-label">🚚 In Transit</div>
          <div className="stat-value" style={{ color: '#f59e0b' }}>{inTransit.length}</div>
          <div style={{ color: '#94a3b8', fontSize: '0.75rem', marginTop: '4px' }}>{stats.transactions.filter(t => t.deliveryStatus === 'Delivered').length} delivered</div>
        </div>
        <div className="stat-card" style={{ borderColor: 'rgba(34,197,94,0.2)' }}>
          <div className="stat-label">💵 Revenue Released</div>
          <div className="stat-value">₹{fmt(Math.round(revenue))}</div>
          <div style={{ color: '#94a3b8', fontSize: '0.75rem', marginTop: '4px' }}>{stats.transactions.filter(t => t.status === 'Escrow').length} in escrow</div>
        </div>
        <div className="stat-card" style={{ borderColor: 'rgba(239,68,68,0.2)' }}>
          <div className="stat-label">⚠️ Pending Action</div>
          <div className="stat-value" style={{ color: '#ef4444' }}>{pendingOffers.length}</div>
          <div style={{ color: '#94a3b8', fontSize: '0.75rem', marginTop: '4px' }}>Offers awaiting response</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '14px' }}>⚡ Quick Actions</h3>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <QuickBtn icon="📦" label="+ Add Produce" onClick={() => onNav?.('my-lots')} color="#22c55e" />
          <QuickBtn icon="🔍" label="Find Buyers" onClick={() => onNav?.('marketplace')} color="#60a5fa" />
          <QuickBtn icon="📈" label="View Prices" onClick={() => onNav?.('market')} color="#22c55e" />
          <QuickBtn icon="🎯" label="Price Discovery" onClick={() => onNav?.('price-discovery')} color="#f59e0b" />
          <QuickBtn icon="🚚" label="Request Transport" onClick={() => onNav?.('logistics')} color="#a855f7" />
          <QuickBtn icon="🏭" label="Find Storage" onClick={() => onNav?.('storage')} color="#f59e0b" />
          <QuickBtn icon="🤝" label="My Offers" onClick={() => onNav?.('offers')} color="#a855f7" />
          <QuickBtn icon="📋" label="Transactions" onClick={() => onNav?.('transactions')} color="#60a5fa" />
        </div>
      </div>

      {/* Bottom Grid */}
      <div className="grid-2">
        {/* Recent Mandi Prices */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h3 style={{ fontSize: '0.92rem', fontWeight: 700 }}>🌾 Today's Mandi Prices</h3>
            <button className="btn btn-sm" onClick={() => onNav?.('market')} style={{ fontSize: '0.75rem', padding: '4px 10px' }}>View All →</button>
          </div>
          {stats.prices.length === 0 ? <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>No market data loaded.</p> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {stats.prices.map(p => (
                <div key={p._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', borderRadius: '8px', background: 'rgba(255,255,255,0.03)' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{p.commodity}</div>
                    <div style={{ color: '#4b5563', fontSize: '0.72rem' }}>{p.market}, {p.state}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ color: '#22c55e', fontWeight: 800 }}>₹{fmt(p.modalPrice)}/Qtl</div>
                    <div style={{ color: '#94a3b8', fontSize: '0.72rem' }}>₹{toKg(p.modalPrice)}/kg</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="card">
          <h3 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: '14px' }}>📊 Order Lifecycle Status</h3>
          {[
            { label: 'Offer Created', icon: '📝', count: stats.offers.length, color: '#94a3b8' },
            { label: 'Offer Accepted', icon: '✅', count: stats.offers.filter(o => o.status === 'Accepted').length, color: '#22c55e' },
            { label: 'Payment Pending', icon: '💳', count: stats.transactions.filter(t => t.status === 'Escrow').length, color: '#f59e0b' },
            { label: 'In Transit', icon: '🚚', count: inTransit.length, color: '#60a5fa' },
            { label: 'Delivered', icon: '📦', count: stats.transactions.filter(t => t.deliveryStatus === 'Delivered').length, color: '#a855f7' },
            { label: 'Payment Released', icon: '💰', count: stats.transactions.filter(t => t.status === 'Released').length, color: '#22c55e' },
          ].map(item => (
            <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <span style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>{item.icon} {item.label}</span>
              <span style={{ fontWeight: 800, color: item.color, fontSize: '1rem' }}>{item.count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
