import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const fmt = n => n != null ? Number(n).toLocaleString('en-IN') : '—';
const toKg = n => n != null ? (Number(n) / 100).toFixed(2) : '—';

const COMMODITIES = ['Wheat','Rice (Basmati)','Maize','Soybean','Cotton','Sugarcane','Groundnut','Mustard','Onion','Potato','Tomato'];
const GRADES = ['A (Premium)', 'B (Good)', 'FAQ (Fair Average Quality)', 'C (Below Average)'];
const GRADE_FACTORS = { 'A (Premium)': 1.12, 'B (Good)': 1.04, 'FAQ (Fair Average Quality)': 1.0, 'C (Below Average)': 0.88 };

const Factor = ({ label, impact, desc }) => (
  <div style={{ padding: '10px 14px', borderRadius: '8px', background: 'rgba(255,255,255,0.03)', borderLeft: `3px solid ${impact > 0 ? '#22c55e' : impact < 0 ? '#ef4444' : '#f59e0b'}` }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontSize: '0.85rem', color: '#cbd5e1', fontWeight: 600 }}>{label}</span>
      <span style={{ fontWeight: 800, fontSize: '0.9rem', color: impact > 0 ? '#22c55e' : impact < 0 ? '#ef4444' : '#f59e0b' }}>
        {impact > 0 ? '+' : ''}{impact}%
      </span>
    </div>
    <div style={{ fontSize: '0.75rem', color: '#4b5563', marginTop: '3px' }}>{desc}</div>
  </div>
);

export default function PriceDiscovery() {
  const { user } = useAuth();
  const [form, setForm] = useState({ commodity: user?.commodity || 'Wheat', quantity: '', grade: 'FAQ (Fair Average Quality)', moisture: '', distance: '30' });
  const [result, setResult] = useState(null);
  const [mandiData, setMandiData] = useState(null);
  const [demands, setDemands] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/demands').then(r => setDemands(r.data.demands || [])).catch(() => {});
  }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const calculate = async () => {
    setLoading(true);
    setResult(null);
    try {
      const r = await api.get(`/market/prices?limit=10&commodity=${encodeURIComponent(form.commodity)}`);
      const prices = r.data.prices || [];
      const [trend] = await Promise.all([api.get(`/market/trends?commodity=${encodeURIComponent(form.commodity)}`)]);
      const trendData = trend.data.trend || [];
      if (!prices.length) { setResult({ error: `No mandi data found for ${form.commodity}. Ask admin to add market prices.` }); return; }

      const baseModal = prices.reduce((s, p) => s + p.modalPrice, 0) / prices.length;
      const baseMin   = prices.reduce((s, p) => s + p.minPrice, 0) / prices.length;
      const baseMax   = prices.reduce((s, p) => s + p.maxPrice, 0) / prices.length;

      // Demand factor
      const matchingDemands = demands.filter(d => d.commodity?.toLowerCase().includes(form.commodity.toLowerCase()) && d.status === 'Active');
      const demandFactor = matchingDemands.length >= 5 ? 1.08 : matchingDemands.length >= 3 ? 1.04 : matchingDemands.length >= 1 ? 1.02 : 1.0;

      // Quality factor
      const gradeFactor = GRADE_FACTORS[form.grade] || 1.0;

      // Quantity factor (bulk discount/premium)
      const qty = parseInt(form.quantity) || 100;
      const quantityFactor = qty >= 1000 ? 1.05 : qty >= 500 ? 1.02 : qty >= 100 ? 1.0 : 0.97;

      // Distance factor
      const dist = parseInt(form.distance) || 30;
      const distanceFactor = dist <= 20 ? 1.03 : dist <= 50 ? 1.0 : dist <= 100 ? 0.97 : 0.93;

      // Moisture factor
      const moist = parseFloat(form.moisture) || 14;
      const moistFactor = moist <= 12 ? 1.03 : moist <= 14 ? 1.0 : moist <= 16 ? 0.97 : 0.93;

      // Trend factor (last 7 days)
      let trendFactor = 1.0;
      if (trendData.length >= 2) {
        const old = trendData[0].modal, curr = trendData[trendData.length - 1].modal;
        trendFactor = old > 0 ? 1 + (curr - old) / old * 0.5 : 1.0;
      }

      const adjustedModal = baseModal * gradeFactor * quantityFactor * distanceFactor * moistFactor * trendFactor * demandFactor;

      setMandiData(prices);
      setResult({
        baseModal: Math.round(baseModal),
        baseMin: Math.round(baseMin),
        baseMax: Math.round(baseMax),
        recommended: Math.round(adjustedModal),
        recommendedMin: Math.round(adjustedModal * 0.95),
        recommendedMax: Math.round(adjustedModal * 1.05),
        confidence: Math.min(95, 60 + prices.length * 5 + matchingDemands.length * 3),
        factors: [
          { label: '📊 Market Modal Price (avg)', impact: 0, desc: `₹${fmt(Math.round(baseModal))}/Qtl across ${prices.length} mandi${prices.length > 1 ? 's' : ''}` },
          { label: '🌾 Quality Grade', impact: Math.round((gradeFactor - 1) * 100), desc: `${form.grade} — ${gradeFactor > 1 ? 'premium' : gradeFactor < 1 ? 'discount applied' : 'standard'}` },
          { label: '⚖️ Quantity (Bulk)', impact: Math.round((quantityFactor - 1) * 100), desc: `${qty} Qtl — ${quantityFactor > 1 ? 'bulk premium' : quantityFactor < 1 ? 'small lot discount' : 'standard'}` },
          { label: '📍 Transport Distance', impact: Math.round((distanceFactor - 1) * 100), desc: `${dist} km to market — ${distanceFactor >= 1 ? 'nearby advantage' : 'distance cost factored'}` },
          { label: '💧 Moisture Content', impact: Math.round((moistFactor - 1) * 100), desc: `${moist}% — ${moistFactor >= 1 ? 'good dry condition' : 'high moisture reduces price'}` },
          { label: '📈 7-Day Price Trend', impact: Math.round((trendFactor - 1) * 100), desc: trendData.length >= 2 ? `${trendData[0].modal > trendData[trendData.length-1].modal ? '↓ Falling' : '↑ Rising'} trend over last 7 days` : 'Insufficient trend data' },
          { label: '🛒 Active Buyer Demand', impact: Math.round((demandFactor - 1) * 100), desc: `${matchingDemands.length} active buyer${matchingDemands.length !== 1 ? 's' : ''} demanding ${form.commodity}` },
        ],
        matchingDemands: matchingDemands.slice(0, 3),
      });
    } catch (e) {
      setResult({ error: 'Failed to calculate. Check server connection.' });
    } finally { setLoading(false); }
  };

  return (
    <div>
      <div className="page-header">
        <h2>🎯 Price Discovery Engine</h2>
        <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Indicative recommended selling range for your produce</span>
      </div>

      <div className="grid-2" style={{ marginBottom: '24px', alignItems: 'start' }}>
        {/* Input Form */}
        <div className="card">
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '18px' }}>📋 Your Produce Details</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label>Commodity</label>
              <select value={form.commodity} onChange={e => set('commodity', e.target.value)}>
                {COMMODITIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label>Quantity (Quintal)</label>
              <input type="number" placeholder="e.g. 200" value={form.quantity} onChange={e => set('quantity', e.target.value)} min="1" />
            </div>
            <div>
              <label>Quality Grade</label>
              <select value={form.grade} onChange={e => set('grade', e.target.value)}>
                {GRADES.map(g => <option key={g}>{g}</option>)}
              </select>
            </div>
            <div>
              <label>Moisture Content (%)</label>
              <input type="number" placeholder="e.g. 12 (ideal is ≤14%)" value={form.moisture} onChange={e => set('moisture', e.target.value)} min="8" max="30" step="0.5" />
            </div>
            <div>
              <label>Distance to Market (km)</label>
              <input type="number" placeholder="e.g. 30" value={form.distance} onChange={e => set('distance', e.target.value)} min="1" max="500" />
            </div>
            <button className="btn" onClick={calculate} disabled={loading} style={{ marginTop: '4px', fontSize: '0.9rem', padding: '12px' }}>
              {loading ? '⏳ Calculating...' : '🎯 Get Recommended Price'}
            </button>
          </div>
        </div>

        {/* Result Panel */}
        <div>
          {!result && (
            <div className="card" style={{ textAlign: 'center', padding: '40px 20px' }}>
              <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🎯</div>
              <div style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Fill in your produce details and click<br /><strong style={{ color: '#22c55e' }}>Get Recommended Price</strong> to see your indicative selling range.</div>
              <div style={{ marginTop: '14px', fontSize: '0.78rem', color: '#4b5563' }}>Factors considered: Market price • Quality • Quantity • Distance • Moisture • Demand • Trend</div>
            </div>
          )}
          {result?.error && (
            <div className="card" style={{ borderColor: 'rgba(239,68,68,0.3)', textAlign: 'center', padding: '30px' }}>
              <div style={{ fontSize: '2rem', marginBottom: '8px' }}>❌</div>
              <div style={{ color: '#ef4444' }}>{result.error}</div>
            </div>
          )}
          {result && !result.error && (
            <>
              {/* Main Price Card */}
              <div className="card" style={{ marginBottom: '16px', textAlign: 'center', background: 'linear-gradient(135deg, rgba(34,197,94,0.08) 0%, rgba(21,128,61,0.05) 100%)', border: '1px solid rgba(34,197,94,0.25)' }}>
                <div style={{ fontSize: '0.82rem', color: '#94a3b8', marginBottom: '4px' }}>RECOMMENDED SELLING RANGE</div>
                <div style={{ fontSize: '2.2rem', fontWeight: 900, color: '#22c55e', lineHeight: 1 }}>
                  ₹{fmt(result.recommendedMin)} – ₹{fmt(result.recommendedMax)}
                </div>
                <div style={{ fontSize: '1rem', color: '#94a3b8', marginBottom: '8px' }}>/Quintal</div>
                <div style={{ fontSize: '0.9rem', color: '#60a5fa' }}>
                  ₹{(result.recommendedMin / 100).toFixed(2)} – ₹{(result.recommendedMax / 100).toFixed(2)} /kg
                </div>
                <div style={{ marginTop: '12px', padding: '8px 16px', background: 'rgba(34,197,94,0.1)', borderRadius: '20px', display: 'inline-block' }}>
                  <span style={{ color: '#94a3b8', fontSize: '0.78rem' }}>Confidence Score: </span>
                  <span style={{ color: '#22c55e', fontWeight: 800, fontSize: '1rem' }}>{result.confidence}%</span>
                </div>
                <div style={{ marginTop: '10px', fontSize: '0.75rem', color: '#4b5563' }}>
                  Mandi Avg: ₹{fmt(result.baseModal)}/Qtl &nbsp;•&nbsp; Min: ₹{fmt(result.baseMin)} &nbsp;•&nbsp; Max: ₹{fmt(result.baseMax)}
                </div>
              </div>

              {/* Factors */}
              <div className="card" style={{ marginBottom: '16px' }}>
                <h4 style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: '12px' }}>📊 Price Factors</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {result.factors.map(f => <Factor key={f.label} {...f} />)}
                </div>
              </div>

              {/* Matching Buyers */}
              {result.matchingDemands?.length > 0 && (
                <div className="card">
                  <h4 style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: '12px' }}>🛒 Active Buyers for {form.commodity}</h4>
                  {result.matchingDemands.map(d => (
                    <div key={d._id} style={{ padding: '10px 12px', borderRadius: '8px', background: 'rgba(34,197,94,0.05)', border: '1px solid rgba(34,197,94,0.15)', marginBottom: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontWeight: 700 }}>{d.buyerName}</span>
                        <span style={{ color: '#22c55e', fontWeight: 800 }}>₹{fmt(d.pricePerQtl)}/Qtl</span>
                      </div>
                      <div style={{ color: '#94a3b8', fontSize: '0.75rem', marginTop: '3px' }}>Needs {fmt(d.quantity)} Qtl • {d.quality} grade • {d.location}</div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
