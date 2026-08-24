import React, { useEffect, useState } from 'react';
import api from '../../services/api';

export default function Marketplace() {
  const [lots, setLots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showOffer, setShowOffer] = useState(null);
  const [offerForm, setOfferForm] = useState({ offeredPrice: '', quantity: '', message: '' });
  const [msg, setMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = () => api.get('/lots?status=Listed&limit=100').then(r => setLots(r.data.lots || [])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const submitOffer = async e => {
    e.preventDefault(); setSubmitting(true);
    try {
      await api.post('/offers', { ...offerForm, lotId: showOffer._id });
      setMsg('✅ Offer submitted successfully!');
      setShowOffer(null);
      setOfferForm({ offeredPrice: '', quantity: '', message: '' });
      setTimeout(() => setMsg(''), 4000);
    } catch (err) { setMsg(`Error: ${err.message}`); }
    finally { setSubmitting(false); }
  };

  const filtered = lots.filter(l =>
    !search ||
    l.commodity.toLowerCase().includes(search.toLowerCase()) ||
    (l.ownerId?.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (l.location || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <h2>🛒 Browse Crop Lots</h2>
        <input style={{ width: '240px' }} placeholder="Search commodity / farmer / location..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      {msg && <div className={`alert ${msg.startsWith('Error') ? 'alert-error' : 'alert-success'}`}>{msg}</div>}

      {showOffer && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowOffer(null)}>
          <div className="modal">
            <h3>🤝 Place Offer — {showOffer.commodity}</h3>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '16px' }}>
              Farmer's ask: <strong style={{ color: '#22c55e' }}>₹{showOffer.expectedPrice}/Qtl</strong> • Available: <strong>{showOffer.quantity} Qtl</strong>
              {showOffer.location && <span> • {showOffer.location}</span>}
            </p>
            <form onSubmit={submitOffer}>
              <div className="form-group">
                <label>Your Offer Price (₹/Qtl) *</label>
                <input type="number" min="1" value={offerForm.offeredPrice} onChange={e => setOfferForm(f => ({ ...f, offeredPrice: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label>Quantity (Qtl) *</label>
                <input type="number" min="1" max={showOffer.quantity} value={offerForm.quantity} onChange={e => setOfferForm(f => ({ ...f, quantity: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label>Message to Farmer</label>
                <textarea rows={2} value={offerForm.message} onChange={e => setOfferForm(f => ({ ...f, message: e.target.value }))} placeholder="Bulk purchase for processing unit in Pune..." />
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowOffer(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? 'Submitting...' : 'Submit Offer'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? <div className="loading">Loading marketplace...</div> : (
        <>
          <p style={{ color: '#94a3b8', fontSize: '0.83rem', marginBottom: '16px' }}>{filtered.length} lot{filtered.length !== 1 ? 's' : ''} available</p>
          <div className="grid-2">
            {filtered.map(lot => (
              <div key={lot._id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '1rem' }}>
                      {lot.commodity}
                      {lot.variety && <span style={{ color: '#94a3b8', fontSize: '0.8rem', marginLeft: '6px' }}>({lot.variety})</span>}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '2px' }}>
                      by {lot.ownerName || 'Farmer'} {lot.location && `• ${lot.location}`}
                    </div>
                  </div>
                  <span className="badge badge-green">{lot.grade || 'FAQ'}</span>
                </div>

                <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ fontSize: '0.68rem', color: '#94a3b8', textTransform: 'uppercase' }}>Quantity</div>
                    <div style={{ fontWeight: 700, color: '#22c55e', fontSize: '1.1rem' }}>{lot.quantity} Qtl</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.68rem', color: '#94a3b8', textTransform: 'uppercase' }}>Asking Price</div>
                    <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>₹{lot.expectedPrice}/Qtl</div>
                  </div>
                  {lot.location && (
                    <div>
                      <div style={{ fontSize: '0.68rem', color: '#94a3b8', textTransform: 'uppercase' }}>Location</div>
                      <div style={{ fontSize: '0.85rem' }}>{lot.location}</div>
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                  {lot.moisture != null && <span style={{ fontSize: '0.73rem', color: '#94a3b8' }}>💧 {lot.moisture}% moisture</span>}
                  {lot.foreignMatter != null && <span style={{ fontSize: '0.73rem', color: '#94a3b8' }}>🌿 {lot.foreignMatter}% FM</span>}
                  {lot.damagedGrains != null && <span style={{ fontSize: '0.73rem', color: '#94a3b8' }}>⚠️ {lot.damagedGrains}% damaged</span>}
                </div>

                <button
                  className="btn btn-primary"
                  style={{ marginTop: 'auto', justifyContent: 'center' }}
                  onClick={() => { setShowOffer(lot); setOfferForm({ offeredPrice: '', quantity: '', message: '' }); }}
                >
                  🤝 Make Offer
                </button>
              </div>
            ))}
            {filtered.length === 0 && (
              <div style={{ gridColumn: '1/-1', textAlign: 'center', color: '#94a3b8', padding: '40px' }}>
                No lots available. Try clearing the search, or run the seed script to populate demo data.
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
