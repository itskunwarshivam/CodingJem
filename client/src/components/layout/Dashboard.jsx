import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Header from './Header';
import Sidebar from './Sidebar';

// Farmer / FPO panels
import FarmerOverview from '../farmer/FarmerOverview';
import MarketIntel from '../farmer/MarketIntel';
import PriceDiscovery from '../farmer/PriceDiscovery';
import Marketplace from '../farmer/Marketplace';
import CropLots from '../farmer/CropLots';
import FarmerOffers from '../farmer/FarmerOffers';
import Storage from '../farmer/Storage';
import Logistics from '../farmer/Logistics';
import Payments from '../farmer/Payments';
import Disputes from '../shared/Disputes';

// Buyer panels
import BuyerMarketplace from '../buyer/Marketplace';
import DemandCenter from '../buyer/DemandCenter';
import MyOffers from '../buyer/MyOffers';
import Purchases from '../buyer/Purchases';

// Logistics panels
import ShipmentsBoard from '../logistics/ShipmentsBoard';
import VehicleTracking from '../logistics/VehicleTracking';

// Admin panels
import AdminAnalytics from '../admin/AdminAnalytics';
import AdminTransactions from '../admin/AdminTransactions';
import KycManagement from '../admin/KycManagement';
import MarketAdmin from '../admin/MarketAdmin';
import AllLots from '../admin/AllLots';
import ApprovalCenter from '../admin/ApprovalCenter';
import AuditLog from '../admin/AuditLog';
import Announcements from '../admin/Announcements';
import FeeConfig from '../admin/FeeConfig';
import FraudAlerts from '../admin/FraudAlerts';
import WarehouseAdmin from '../admin/WarehouseAdmin';

const defaultTabs = {
  Farmer: 'overview', FPO: 'overview',
  Buyer: 'marketplace', 'Logistics Provider': 'shipments', Admin: 'analytics',
};

export default function Dashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState(defaultTabs[user?.role] || 'overview');

  // Allow child components to navigate between tabs
  const onNav = (tab) => setActiveTab(tab);

  const renderPanel = () => {
    const role = user?.role;
    switch (activeTab) {
      // Farmer / FPO
      case 'overview':        return <FarmerOverview onNav={onNav} />;
      case 'market':          return <MarketIntel />;
      case 'price-discovery': return <PriceDiscovery />;
      case 'marketplace':     return role === 'Buyer' ? <BuyerMarketplace /> : <Marketplace onNav={onNav} />;
      case 'my-lots':         return <CropLots />;
      case 'lots':            return role === 'Admin' ? <AllLots /> : <CropLots />;
      case 'offers':          return <FarmerOffers />;
      case 'storage':         return <Storage />;
      case 'logistics':       return <Logistics />;
      case 'payments':        return <Payments />;
      case 'disputes':        return <Disputes />;
      // Buyer
      case 'demands':         return <DemandCenter />;
      case 'my-offers':       return <MyOffers />;
      case 'purchases':       return <Purchases />;
      // Logistics
      case 'shipments':       return <ShipmentsBoard />;
      case 'tracking':        return <VehicleTracking />;
      // Admin
      case 'analytics':       return <AdminAnalytics />;
      case 'transactions':    return <AdminTransactions />;
      case 'kyc':             return <KycManagement />;
      case 'market-admin':    return <MarketAdmin />;
      case 'approval':        return <ApprovalCenter />;
      case 'audit-log':       return <AuditLog />;
      case 'announcements':   return <Announcements />;
      case 'fee-config':      return <FeeConfig />;
      case 'fraud-alerts':    return <FraudAlerts />;
      case 'warehouses':      return <WarehouseAdmin />;
      default:                return <div className="card"><p style={{ color: '#94a3b8' }}>Panel coming soon.</p></div>;
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />
      <div style={{ display: 'flex', flex: 1 }}>
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} role={user?.role} />
        <main style={{ flex: 1, padding: '28px', overflowY: 'auto', maxWidth: 'calc(100vw - 220px)' }}>
          {renderPanel()}
        </main>
      </div>
    </div>
  );
}
