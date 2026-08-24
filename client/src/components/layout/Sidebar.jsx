import React from 'react';

const navItems = {
  Farmer: [
    { id: 'overview',        icon: '📊', label: 'Dashboard' },
    { id: 'market',          icon: '📈', label: 'Mandi Intelligence' },
    { id: 'price-discovery', icon: '🎯', label: 'Price Discovery' },
    { id: 'marketplace',     icon: '🛒', label: 'Find Buyers' },
    { id: 'my-lots',         icon: '🌾', label: 'My Crop Lots' },
    { id: 'offers',          icon: '🤝', label: 'Buyer Offers' },
    { id: 'storage',         icon: '🏬', label: 'Warehousing' },
    { id: 'logistics',       icon: '🚚', label: 'Transport' },
    { id: 'payments',        icon: '💰', label: 'Escrow Payments' },
    { id: 'disputes',        icon: '⚠️', label: 'Disputes' },
  ],
  FPO: [
    { id: 'overview',        icon: '📊', label: 'Dashboard' },
    { id: 'market',          icon: '📈', label: 'Mandi Intelligence' },
    { id: 'price-discovery', icon: '🎯', label: 'Price Discovery' },
    { id: 'marketplace',     icon: '🛒', label: 'Find Buyers' },
    { id: 'my-lots',         icon: '🌾', label: 'Aggregate Lots' },
    { id: 'offers',          icon: '🤝', label: 'Offers' },
    { id: 'storage',         icon: '🏬', label: 'Storage' },
    { id: 'payments',        icon: '💰', label: 'Payments' },
    { id: 'disputes',        icon: '⚠️', label: 'Disputes' },
  ],
  Buyer: [
    { id: 'marketplace',   icon: '🛒', label: 'Browse Lots' },
    { id: 'demands',       icon: '📢', label: 'Demand Center' },
    { id: 'my-offers',     icon: '🤝', label: 'My Bids' },
    { id: 'purchases',     icon: '📦', label: 'Purchases' },
    { id: 'market',        icon: '📈', label: 'Market Prices' },
    { id: 'disputes',      icon: '⚠️', label: 'Disputes' },
  ],
  'Logistics Provider': [
    { id: 'shipments', icon: '📋', label: 'Shipments Board' },
    { id: 'tracking',  icon: '📍', label: 'Vehicle Tracking' },
  ],
  Admin: [
    { id: 'analytics',     icon: '📊', label: 'Analytics' },
    { id: 'approval',      icon: '🪪', label: 'Approval Center' },
    { id: 'transactions',  icon: '💳', label: 'Transactions' },
    { id: 'disputes',      icon: '⚠️', label: 'Disputes' },
    { id: 'kyc',           icon: '👥', label: 'KYC & Users' },
    { id: 'announcements', icon: '📢', label: 'Announcements' },
    { id: 'fee-config',    icon: '💸', label: 'Fee Config' },
    { id: 'fraud-alerts',  icon: '🚨', label: 'Fraud Alerts' },
    { id: 'audit-log',     icon: '📋', label: 'Audit Log' },
    { id: 'market-admin',  icon: '📈', label: 'Market Prices' },
    { id: 'lots',          icon: '🌾', label: 'All Lots' },
    { id: 'warehouses',    icon: '🏬', label: 'Warehouses' },
  ],
};

export default function Sidebar({ activeTab, setActiveTab, role }) {
  const items = navItems[role] || navItems['Farmer'];

  return (
    <aside style={{
      width: '220px', minHeight: 'calc(100vh - 64px)',
      background: '#111811', borderRight: '1px solid rgba(34,197,94,0.18)',
      padding: '16px 0', position: 'sticky', top: '64px',
      alignSelf: 'flex-start', flexShrink: 0, overflowY: 'auto',
    }}>
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '2px', padding: '0 8px' }}>
        {items.map(item => (
          <button key={item.id} onClick={() => setActiveTab(item.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: '10px',
              padding: '9px 14px', borderRadius: '10px', border: 'none',
              textAlign: 'left', fontSize: '0.86rem', fontWeight: 600,
              background: activeTab === item.id ? 'rgba(34,197,94,0.12)' : 'transparent',
              color: activeTab === item.id ? '#22c55e' : '#94a3b8',
              cursor: 'pointer', transition: 'all 0.15s',
              borderLeft: activeTab === item.id ? '3px solid #22c55e' : '3px solid transparent',
            }}>
            <span style={{ fontSize: '1rem', minWidth: '20px' }}>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>
    </aside>
  );
}
