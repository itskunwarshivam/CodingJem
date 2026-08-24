import React, { useEffect, useState, useCallback } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import api from '../../services/api';

const fmt = n => n != null ? Number(n).toLocaleString('en-IN') : '—';
const toKg = n => n != null ? (Number(n) / 100).toFixed(2) : '—';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#1a2a1a', border: '1px solid rgba(34,197,94,0.3)', borderRadius: '8px', padding: '10px 14px', fontSize: '0.82rem' }}>
      <div style={{ color: '#94a3b8', marginBottom: '4px' }}>{label}</div>
      {payload.map(p => <div key={p.dataKey} style={{ color: p.color, fontWeight: 700 }}>₹{fmt(p.value)}/Qtl</div>)}
    </div>
  );
};

const COMMODITIES = ['Wheat','Rice (Basmati)','Maize','Soybean','Cotton','Sugarcane','Groundnut','Mustard','Onion','Potato'];

export default function MarketIntel() {
  const [prices, setPrices] = useState([]);
  const [summary, setSummary] = useState([]);
  const [trend, setTrend] = useState([]);
  const [selectedCommodity, setSelectedCommodity] = useState('Wheat');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [lastUpdated] = useState(new Date());
  const [mandiMode, setMandiMode] = useState(false);

  const loadTrend = useCallback(async (commodity) => {
    try {
      const r = await api.get(`/market/trends?commodity=${encodeURIComponent(commodity)}`);
      setTrend(r.data.trend || []);
    } catch {}
  }, []);

  useEffect(() => {
    Promise.all([api.get('/market/prices?limit=100'), api.get('/market/summary')])
      .then(([pr, su]) => { setPrices(pr.data.prices || []); setSummary(su.data.summary || []); })
      .catch(() => {})
      .finally(() => setLoading(false));
    loadTrend(selectedCommodity);
  }, []);

  useEffect(() => { loadTrend(selectedCommodity); }, [selectedCommodity]);

  const filtered = prices.filter(p =>
    !search || p.commodity?.toLowerCase().includes(search.toLowerCase()) ||
    p.market?.toLowerCase().includes(search.toLowerCase()) || (p.state || '').toLowerCase().includes(search.toLowerCase())
  );

  // Group by commodity for nearby mandi comparison
  const byComm = {};
  prices.forEach(p => { if (!byComm[p.commodity]) byComm[p.commodity] = []; byComm[p.commodity].push(p); });
  const nearbyList = byComm[selectedCommodity] || [];

  if (loading) return <div className="loading">⏳ Loading mandi intelligence...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>📈 {mandiMode ? '🏪 Mandi Board — Today\'s Prices' : 'Mandi Intelligence'}</h2>
          {mandiMode && <div style={{ fontSize: '0.78rem', color: '#4b5563', marginTop: '2px' }}>आज का मंडी भाव • AGMARKNET data</div>}
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <span style={{ fontSize: '0.75rem', color: '#4b5563' }}>
            🕐 {lastUpdated.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
          </span>
          <button onClick={() => setMandiMode(m => !m)}
            style={{ padding: '6px 14px', borderRadius: '20px', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '0.8rem',
              background: mandiMode ? '#22c55e' : 'rgba(34,197,94,0.12)', color: mandiMode ? '#000' : '#22c55e' }}>
            {mandiMode ? '📊 Full View' : '🏪 Mandi Mode'}
          </button>
        </div>
      </div>

      {/* ── MANDI MODE — Fast Trader Board ── */}
      {mandiMode && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '12px', marginBottom: '24px' }}>
            {prices.map(p => (
              <div key={p._id} style={{ background: '#111811', border: '1px solid rgba(34,197,94,0.15)', borderRadius: '14px', padding: '16px', cursor: 'pointer' }}
                onClick={() => { setMandiMode(false); setSelectedCommodity(p.commodity); }}>
                <div style={{ fontWeight: 800, fontSize: '1rem', color: '#f1f5f9', marginBottom: '2px' }}>{p.commodity}</div>
                <div style={{ fontSize: '0.72rem', color: '#4b5563', marginBottom: '10px' }}>📍 {p.market}, {p.state}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '0.62rem', color: '#94a3b8', textTransform: 'uppercase' }}>Min</div>
                    <div style={{ fontWeight: 700, color: '#f87171' }}>₹{Number(p.minPrice).toLocaleString('en-IN')}</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '0.62rem', color: '#94a3b8', textTransform: 'uppercase' }}>Modal</div>
                    <div style={{ fontWeight: 900, color: '#22c55e', fontSize: '1.1rem' }}>₹{Number(p.modalPrice).toLocaleString('en-IN')}</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '0.62rem', color: '#94a3b8', textTransform: 'uppercase' }}>Max</div>
                    <div style={{ fontWeight: 700, color: '#60a5fa' }}>₹{Number(p.maxPrice).toLocaleString('en-IN')}</div>
                  </div>
                </div>
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '8px', display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem' }}>
                  <span style={{ color: '#94a3b8' }}>Per Quintal</span>
                  <span style={{ color: '#60a5fa', fontWeight: 700 }}>₹{(p.modalPrice / 100).toFixed(2)}/kg</span>
                </div>
              </div>
            ))}
          </div>
          <p style={{ color: '#4b5563', fontSize: '0.75rem', textAlign: 'center' }}>
            📊 Source: AGMARKNET · Click any commodity card to view its 7-day price trend
          </p>
        </div>
      )}

      {/* ── STANDARD VIEW ── */}
      {!mandiMode && (
        <>
          {/* Summary Cards */}
          {summary.length > 0 && (
            <div className="grid-3" style={{ marginBottom: '24px' }}>
          {summary.slice(0, 6).map(s => (
            <div key={s._id} className="stat-card" style={{ cursor: 'pointer', border: selectedCommodity === s._id ? '1px solid #22c55e' : '1px solid rgba(34,197,94,0.1)', transition: 'all 0.2s' }}
              onClick={() => setSelectedCommodity(s._id)}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ fontSize: '1rem', fontWeight: 800, color: '#f1f5f9' }}>{s._id}</div>
                {selectedCommodity === s._id && <span style={{ fontSize: '0.68rem', background: '#22c55e', color: '#000', borderRadius: '8px', padding: '1px 7px', fontWeight: 700 }}>SELECTED</span>}
              </div>
              <div style={{ marginTop: '6px' }}>
                <div className="stat-value" style={{ fontSize: '1.3rem' }}>₹{fmt(s.latestModal)}<span style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 400 }}>/Qtl</span></div>
                <div style={{ color: '#22c55e', fontSize: '0.85rem', fontWeight: 600 }}>₹{toKg(s.latestModal)}/kg</div>
              </div>
              <div className="stat-label" style={{ marginTop: '4px' }}>{s.market} • {s.state}</div>
            </div>
          ))}
        </div>
      )}

      {/* Price Trend Chart */}
      <div className="grid-2" style={{ marginBottom: '24px' }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700 }}>📊 7-Day Price Trend</h3>
            <select value={selectedCommodity} onChange={e => setSelectedCommodity(e.target.value)} style={{ width: 'auto', padding: '5px 10px', fontSize: '0.8rem' }}>
              {COMMODITIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          {trend.length === 0 ? (
            <p style={{ color: '#94a3b8', textAlign: 'center', padding: '24px' }}>No trend data available for {selectedCommodity}</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={trend}>
                <defs>
                  <linearGradient id="modalGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(1)}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="modal" stroke="#22c55e" strokeWidth={2.5} fill="url(#modalGrad)" name="Modal Price" dot={{ fill: '#22c55e', r: 3 }} activeDot={{ r: 5 }} />
                <Line type="monotone" dataKey="min" stroke="#94a3b8" strokeWidth={1} strokeDasharray="4 4" dot={false} name="Min" />
                <Line type="monotone" dataKey="max" stroke="#60a5fa" strokeWidth={1} strokeDasharray="4 4" dot={false} name="Max" />
              </AreaChart>
            </ResponsiveContainer>
          )}
          <div style={{ display: 'flex', gap: '16px', marginTop: '10px', fontSize: '0.72rem', color: '#94a3b8' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><span style={{ width: '12px', height: '2px', background: '#22c55e', display: 'inline-block' }}></span>Modal (Avg)</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><span style={{ width: '12px', height: '2px', background: '#94a3b8', display: 'inline-block', borderTop: '2px dashed #94a3b8' }}></span>Min</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><span style={{ width: '12px', height: '2px', background: '#60a5fa', display: 'inline-block', borderTop: '2px dashed #60a5fa' }}></span>Max</span>
          </div>
        </div>

        {/* Nearby Mandi Comparison */}
        <div className="card">
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '14px' }}>📍 Nearby Mandi Comparison</h3>
          <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginBottom: '10px' }}>Commodity: <strong style={{ color: '#22c55e' }}>{selectedCommodity}</strong></div>
          {nearbyList.length === 0 ? (
            <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>No mandi data for {selectedCommodity}</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {nearbyList.slice(0, 5).map((p, i) => {
                const isHighest = nearbyList.every(x => x.modalPrice <= p.modalPrice);
                return (
                  <div key={p._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: '8px', background: 'rgba(255,255,255,0.04)', border: isHighest ? '1px solid rgba(34,197,94,0.3)' : '1px solid transparent' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{p.market}</div>
                      <div style={{ color: '#94a3b8', fontSize: '0.72rem' }}>{p.district}, {p.state}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 800, color: isHighest ? '#22c55e' : '#f1f5f9', fontSize: '0.95rem' }}>₹{fmt(p.modalPrice)}/Qtl</div>
                      <div style={{ color: '#94a3b8', fontSize: '0.72rem' }}>₹{toKg(p.modalPrice)}/kg</div>
                    </div>
                    {isHighest && <span style={{ background: '#22c55e', color: '#000', borderRadius: '6px', padding: '1px 7px', fontSize: '0.68rem', fontWeight: 700, marginLeft: '8px' }}>BEST</span>}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Full Price Table */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700 }}>📋 AGMARKNET Live Prices</h3>
          <input style={{ width: '240px' }} placeholder="Search commodity / market / state..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        {filtered.length === 0 ? (
          <p style={{ color: '#94a3b8', textAlign: 'center', padding: '24px' }}>No data found.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr><th>Commodity</th><th>Market</th><th>State</th><th>Min ₹/Qtl</th><th>Modal ₹/Qtl</th><th>Max ₹/Qtl</th><th style={{ color: '#60a5fa' }}>Modal ₹/kg</th><th>Date</th></tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p._id} style={{ cursor: 'pointer' }} onClick={() => setSelectedCommodity(p.commodity)}>
                    <td style={{ fontWeight: 700 }}>{p.commodity}</td>
                    <td style={{ color: '#94a3b8' }}>{p.market}</td>
                    <td style={{ color: '#94a3b8' }}>{p.state}</td>
                    <td>₹{fmt(p.minPrice)}</td>
                    <td style={{ color: '#22c55e', fontWeight: 700 }}>₹{fmt(p.modalPrice)}</td>
                    <td>₹{fmt(p.maxPrice)}</td>
                    <td>
                      <span style={{ background: 'rgba(96,165,250,0.12)', color: '#60a5fa', padding: '2px 8px', borderRadius: '6px', fontWeight: 700, fontSize: '0.84rem' }}>
                        ₹{toKg(p.modalPrice)}/kg
                      </span>
                    </td>
                    <td style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{p.arrivalDate ? new Date(p.arrivalDate).toLocaleDateString('en-IN') : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p style={{ color: '#4b5563', fontSize: '0.72rem', marginTop: '10px' }}>
          * 1 Quintal (Qtl) = 100 kg &nbsp;•&nbsp; Click any commodity row to view its trend chart above
        </p>
      </div>
        </>
      )}
    </div>
  );
}
