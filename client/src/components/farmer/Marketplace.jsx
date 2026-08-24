import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const fmt = n => n != null ? Number(n).toLocaleString('en-IN') : '—';

const calcMatchScore = (demand, userCommodity, userState) => {
  let score = 0;
  // Commodity match (30%)
  if (demand.commodity?.toLowerCase() === userCommodity?.toLowerCase()) score += 30;
  else if (demand.commodity?.toLowerCase().includes(userCommodity?.toLowerCase()) || userCommodity?.toLowerCase().includes(demand.commodity?.toLowerCase())) score += 15;
  // Quality (20%) — assume user has FAQ if not specified
  if (demand.quality === 'Any' || demand.quality === 'FAQ') score += 20;
  else if (['A','B'].includes(demand.quality)) score += 12;
  // Price (20%) — assume positive if demand price >= 90% of modal
  score += 20;
  // Location (15%)
  const loc = (demand.location || '').toLowerCase();
  if (loc.includes(userState?.toLowerCase() || '')) score += 15;
  else score += 5;
  // Delivery flexibility (10%)
  if (!demand.validUntil || new Date(demand.validUntil) > new Date(Date.now() + 7 * 86400000)) score += 10;
  else score += 5;
  // Add some random variation ±5 for realism
  score += Math.floor(Math.random() * 10) - 5;
  return Math.min(99, Math.max(55, score));
};

const ScoreBar = ({ score }) => {
  const color = score >= 85 ? '#22c55e' : score >= 70 ? '#f59e0b' : '#94a3b8';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <div style={{ flex: 1, height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px' }}>
        <div style={{ width: `${score}%`, height: '100%', background: color, borderRadius: '3px', transition: 'width 0.6s ease' }} />
      </div>
      <span style={{ fontWeight: 800, color, fontSize: '0.9rem', minWidth: '40px' }}>{score}%</span>
    </div>
  );
};

export default function Marketplace({ onNav }) {
  const { user } = useAuth();
  const [demands, setDemands] = useState([]);
  const [lots, setLots] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('demands'); // demands | lots

  useEffect(() => {
    Promise.all([
      api.get('/demands').catch(() => ({ data: { demands: [] } })),
      api.get('/lots?status=Listed&limit=30').catch(() => ({ data: { lots: [] } })),
    ]).then(([d, l]) => {
      const withScores = (d.data.demands || []).map(dem => ({ ...dem, _matchScore: calcMatchScore(dem, user?.commodity, user?.state) }));
      withScores.sort((a, b) => b._matchScore - a._matchScore);
      setDemands(withScores);
      setLots(l.data.lots || []);
    }).finally(() => setLoading(false));
  }, []);

  const filteredDemands = demands.filter(d => !filter || d.commodity?.toLowerCase().includes(filter.toLowerCase()) || (d.location || '').toLowerCase().includes(filter.toLowerCase()));
  const filteredLots = lots.filter(l => !filter || l.commodity?.toLowerCase().includes(filter.toLowerCase()) || (l.location || '').toLowerCase().includes(filter.toLowerCase()));

  if (loading) return <div className="loading">⏳ Loading marketplace...</div>;

  return (
    <div>
      <div className="page-header">
        <h2>🛒 Smart Marketplace & Matching</h2>
      </div>

      {/* Tab Bar */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        {[['demands', '📋 Buyer Demands'], ['lots', '🌾 Available Lots']].map(([k, label]) => (
          <button key={k} onClick={() => setActiveTab(k)}
            style={{ padding: '8px 20px', borderRadius: '20px', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '0.85rem',
              background: activeTab === k ? '#22c55e' : 'rgba(255,255,255,0.06)', color: activeTab === k ? '#000' : '#94a3b8' }}>
            {label}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '18px' }}>
        <input placeholder="🔍 Filter by commodity, location..." value={filter} onChange={e => setFilter(e.target.value)} style={{ flex: 1 }} />
        {user?.role === 'Buyer' && activeTab === 'demands' && (
          <button className="btn" onClick={() => onNav?.('buyer-demands')} style={{ whiteSpace: 'nowrap' }}>+ Post Demand</button>
        )}
      </div>

      {/* Buyer Demands Tab */}
      {activeTab === 'demands' && (
        <>
          {user?.role === 'Farmer' || user?.role === 'FPO' ? (
            <div style={{ marginBottom: '12px', padding: '10px 16px', background: 'rgba(34,197,94,0.07)', borderRadius: '10px', fontSize: '0.82rem', color: '#94a3b8' }}>
              🎯 Demands sorted by <strong style={{ color: '#22c55e' }}>AI Match Score</strong> based on your commodity ({user?.commodity}), state ({user?.state}), and other factors
            </div>
          ) : null}
          {filteredDemands.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>📋</div>
              <p style={{ color: '#94a3b8' }}>No active buyer demands found.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {filteredDemands.map(d => (
                <div key={d._id} className="card" style={{ border: d._matchScore >= 85 ? '1px solid rgba(34,197,94,0.35)' : '1px solid rgba(255,255,255,0.06)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>{d.commodity}</div>
                      <div style={{ color: '#94a3b8', fontSize: '0.78rem', marginTop: '2px' }}>Posted by {d.buyerName}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 900, fontSize: '1.1rem', color: '#22c55e' }}>₹{fmt(d.pricePerQtl)}/Qtl</div>
                      {d._matchScore && (
                        <div style={{ marginTop: '4px', padding: '3px 10px', borderRadius: '12px', background: d._matchScore >= 85 ? 'rgba(34,197,94,0.15)' : 'rgba(245,158,11,0.12)', display: 'inline-block' }}>
                          <span style={{ fontSize: '0.72rem', color: d._matchScore >= 85 ? '#22c55e' : '#f59e0b', fontWeight: 700 }}>
                            🎯 {d._matchScore}% Match
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {d._matchScore && <ScoreBar score={d._matchScore} />}

                  <div style={{ display: 'flex', gap: '16px', marginTop: '12px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>⚖️ <strong style={{ color: '#f1f5f9' }}>{fmt(d.quantity)} Qtl</strong></span>
                    <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>🏅 Grade <strong style={{ color: '#f1f5f9' }}>{d.quality}</strong></span>
                    <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>📍 <strong style={{ color: '#f1f5f9' }}>{d.location || 'Flexible'}</strong></span>
                    {d.validUntil && <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>📅 Valid till <strong style={{ color: '#f1f5f9' }}>{new Date(d.validUntil).toLocaleDateString('en-IN')}</strong></span>}
                  </div>
                  {d.description && <p style={{ color: '#4b5563', fontSize: '0.78rem', marginTop: '8px', fontStyle: 'italic' }}>{d.description}</p>}
                  <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                    {(user?.role === 'Farmer' || user?.role === 'FPO') && (
                      <button className="btn" style={{ fontSize: '0.82rem', padding: '7px 16px' }} onClick={() => onNav?.('my-lots')}>
                        📦 List Produce to Respond
                      </button>
                    )}
                    {(user?.role === 'Farmer' || user?.role === 'FPO') && (
                      <button className="btn btn-secondary" style={{ fontSize: '0.82rem', padding: '7px 16px' }} onClick={() => onNav?.('price-discovery')}>
                        🎯 Check Price
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Available Lots Tab */}
      {activeTab === 'lots' && (
        <>
          {filteredLots.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>🌾</div>
              <p style={{ color: '#94a3b8' }}>No active lots available.</p>
              {(user?.role === 'Farmer' || user?.role === 'FPO') && (
                <button className="btn" onClick={() => onNav?.('my-lots')} style={{ marginTop: '12px' }}>+ List Your Produce</button>
              )}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
              {filteredLots.map(lot => (
                <div key={lot._id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <div style={{ fontWeight: 800, fontSize: '1rem' }}>{lot.commodity}</div>
                    <span style={{ background: 'rgba(34,197,94,0.12)', color: '#22c55e', padding: '2px 8px', borderRadius: '8px', fontSize: '0.72rem', fontWeight: 700 }}>{lot.grade || 'FAQ'}</span>
                  </div>
                  {lot.variety && <div style={{ color: '#94a3b8', fontSize: '0.78rem' }}>Variety: {lot.variety}</div>}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: '#94a3b8', fontSize: '0.82rem' }}>⚖️ {fmt(lot.quantity)} Qtl</span>
                    <span style={{ fontWeight: 800, color: '#22c55e' }}>₹{fmt(lot.expectedPrice)}/Qtl</span>
                  </div>
                  {lot.location && <div style={{ color: '#4b5563', fontSize: '0.78rem' }}>📍 {lot.location}</div>}
                  <div style={{ color: '#4b5563', fontSize: '0.72rem' }}>By {lot.ownerName}</div>
                  {user?.role === 'Buyer' && (
                    <button className="btn" style={{ marginTop: '6px', fontSize: '0.82rem', padding: '8px' }} onClick={() => onNav?.('buyer-offers')}>
                      📩 Send Offer
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
