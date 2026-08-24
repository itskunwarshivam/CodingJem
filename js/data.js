// Central Data Model, Initial Seed State & Integration Configuration
// Wiped government fallback arrays; maintains simulated marketplace entities (lots, demands, offers, transactions).

const CONFIG = {
  version: "2.1.0",
  apiKey: "579b464db66ec23bdd000001431254b0dfe14c10521f8b5afbcf6bec",
  api: {
    agmarknet: true,
    dataGov: true,
    openweather: true,
    bhuvan: true,
    warehouse: true
  },
  env: {
    DATA_GOV_API_KEY: window.ENV?.DATA_GOV_API_KEY || "",
    DATA_GOV_YIELD_RESOURCE_ID: window.ENV?.DATA_GOV_YIELD_RESOURCE_ID || "",
    BHUVAN_API_TOKEN: window.ENV?.BHUVAN_API_TOKEN || "",
    BHUVAN_LAYER_ID: window.ENV?.BHUVAN_LAYER_ID || "",
    OPENWEATHER_API_KEY: window.ENV?.OPENWEATHER_API_KEY || ""
  },
  matchingWeights: {
    price: 30,
    distance: 20,
    quantity: 15,
    quality: 20,
    reputation: 15
  },
  apiEndpoints: {
    agmarknet: "https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070",
    dataGov: "https://api.data.gov.in/resource/",
    openweather: "https://api.openweathermap.org/data/2.5/weather",
    bhuvan: "https://bhuvan-vec2.nrsc.gov.in/bhuvan/wms",
    wdra: "" // Placeholder endpoint (WDRA endpoint 404 - unlisted)
  }
};

// Commodity Quality Grading Specifications (AGMARK Guidelines - NO mock price arrays)
const INITIAL_COMMODITIES = {
  "Wheat": {
    variety: "Sharbati / Lok1",
    moistureStandard: 12.0,
    foreignMatterMax: 0.5,
    damagedGrainsMax: 1.0,
    unit: "Quintal"
  },
  "Paddy": {
    variety: "Swarna / IR64",
    moistureStandard: 14.0,
    foreignMatterMax: 1.0,
    damagedGrainsMax: 2.0,
    unit: "Quintal"
  },
  "Maize": {
    variety: "Yellow Corn",
    moistureStandard: 13.0,
    foreignMatterMax: 1.2,
    damagedGrainsMax: 1.5,
    unit: "Quintal"
  },
  "Cotton": {
    variety: "Long Staple",
    moistureStandard: 8.5,
    foreignMatterMax: 2.0,
    damagedGrainsMax: 1.0,
    unit: "Quintal"
  },
  "Mustard": {
    variety: "Black / Yellow",
    moistureStandard: 8.0,
    foreignMatterMax: 1.0,
    damagedGrainsMax: 1.0,
    unit: "Quintal"
  },
  "Soyabean": {
    variety: "JS 335",
    moistureStandard: 10.0,
    foreignMatterMax: 1.5,
    damagedGrainsMax: 2.0,
    unit: "Quintal"
  },
  "Gram": {
    variety: "Desi / Kabuli",
    moistureStandard: 10.0,
    foreignMatterMax: 1.0,
    damagedGrainsMax: 1.5,
    unit: "Quintal"
  }
};

// Verified Institutional Buyers List (Simulated Marketplace Data)
const INITIAL_BUYERS = [
  {
    buyer_id: "BUY-001",
    company_name: "Patanjali Agro Industries Ltd",
    buyer_type: "Processor",
    location: "Raipur Industrial Zone, CG",
    coords: { lat: 21.2514, lng: 81.6296 },
    verified: true,
    payment_score: 98,
    preferred_crops: ["Wheat", "Paddy", "Mustard"]
  },
  {
    buyer_id: "BUY-002",
    company_name: "ITC Chaupal Fresh Ltd",
    buyer_type: "Institutional Exporter",
    location: "Durg Logistics Hub, CG",
    coords: { lat: 21.1904, lng: 81.2849 },
    verified: true,
    payment_score: 95,
    preferred_crops: ["Wheat", "Maize", "Soyabean"]
  },
  {
    buyer_id: "BUY-003",
    company_name: "Adani Wilmar Agri Solutions",
    buyer_type: "Large Mill Processor",
    location: "Bilaspur Depot, CG",
    coords: { lat: 22.0797, lng: 82.1391 },
    verified: true,
    payment_score: 94,
    preferred_crops: ["Paddy", "Mustard", "Soyabean"]
  },
  {
    buyer_id: "BUY-004",
    company_name: "Chhattisgarh State Civil Supplies Corp",
    buyer_type: "Government Procurement Agency",
    location: "Raipur Mandi Complex, CG",
    coords: { lat: 21.2400, lng: 81.6400 },
    verified: true,
    payment_score: 99,
    preferred_crops: ["Paddy", "Wheat"]
  }
];

// WDRA Registered Warehouses (Labeled explicitly as SIMULATED MVP DATA)
const INITIAL_WAREHOUSES = [
  {
    id: "WH-001",
    name: "Central Warehousing Corp (CWC) Raipur",
    wdra_reg_no: "WDRA/CG/2023/8891",
    location: "Bhanpuri, Raipur",
    coords: { lat: 21.2900, lng: 81.6300 },
    capacity: 15000,
    available: 4200,
    cost: 3.5, // â‚¹ per Quintal per day
    rating: 4.8,
    suitability: ["Wheat", "Paddy", "Maize"],
    data_type: "SIMULATED MVP DATA"
  },
  {
    id: "WH-002",
    name: "CG State Warehousing Corp (SWC) Bhatapara",
    wdra_reg_no: "WDRA/CG/2022/4412",
    location: "Station Road, Bhatapara",
    coords: { lat: 21.7300, lng: 81.9400 },
    capacity: 10000,
    available: 1800,
    cost: 3.0,
    rating: 4.5,
    suitability: ["Wheat", "Paddy"],
    data_type: "SIMULATED MVP DATA"
  },
  {
    id: "WH-003",
    name: "NCML Cold & Dry Storage Facility",
    wdra_reg_no: "WDRA/CG/2024/9102",
    location: "Tedesara, Rajnandgaon",
    coords: { lat: 21.0964, lng: 81.0325 },
    capacity: 20000,
    available: 8500,
    cost: 4.2,
    rating: 4.9,
    suitability: ["Wheat", "Soyabean", "Mustard"],
    data_type: "SIMULATED MVP DATA"
  }
];

// Sample Crop Lots (Simulated Marketplace Listings)
const INITIAL_LOTS = [
  {
    lot_id: "LOT-WHT-2026-0012",
    owner_id: "USR-001",
    owner_name: "Rajesh Kumar (Farmer)",
    commodity: "Wheat",
    variety: "Sharbati",
    quantity: 120, // Quintals
    expected_price: 2550, // â‚¹ per Quintal
    location: "Bhatapara Village, Chhattisgarh",
    coords: { lat: 21.7200, lng: 81.9300 },
    harvest_date: "2026-03-10",
    availability_date: "2026-03-15",
    status: "Listed",
    quality_grade: {
      moisture: 11.2,
      foreignMatter: 0.3,
      damagedGrains: 0.5,
      grade: "A",
      verifier: "AGMARK Assayed (CG Agri Lab)",
      verification_date: "2026-03-12"
    },
    images: ["https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600&auto=format&fit=crop&q=60"],
    report_file: "quality_cert_LOT0012.pdf",
    created_at: "2026-03-12T10:30:00Z"
  },
  {
    lot_id: "LOT-PDY-2026-0045",
    owner_id: "USR-001",
    owner_name: "Rajesh Kumar (Farmer)",
    commodity: "Paddy",
    variety: "Swarna",
    quantity: 250,
    expected_price: 2380,
    location: "Bhatapara Village, Chhattisgarh",
    coords: { lat: 21.7200, lng: 81.9300 },
    harvest_date: "2026-03-01",
    availability_date: "2026-03-05",
    status: "Listed",
    quality_grade: {
      moisture: 13.5,
      foreignMatter: 0.8,
      damagedGrains: 1.2,
      grade: "B+",
      verifier: "AGMARK Assayed (CG Agri Lab)",
      verification_date: "2026-03-04"
    },
    images: ["https://images.unsplash.com/photo-1536657464919-892534f60d6e?w=600&auto=format&fit=crop&q=60"],
    report_file: "quality_cert_LOT0045.pdf",
    created_at: "2026-03-04T14:15:00Z"
  }
];

// Sample Buyer Demands
const INITIAL_DEMANDS = [
  {
    demand_id: "DEM-2026-089",
    buyer_id: "BUY-001",
    buyer_name: "Patanjali Agro Industries Ltd",
    commodity: "Wheat",
    quantity: 500,
    required_quality: "Grade A (Moisture < 12%)",
    max_price: 2580,
    delivery_location: "Raipur Industrial Depot",
    coords: { lat: 21.2514, lng: 81.6296 },
    required_date: "2026-03-25",
    created_at: "2026-03-10"
  },
  {
    demand_id: "DEM-2026-092",
    buyer_id: "BUY-002",
    buyer_name: "ITC Chaupal Fresh Ltd",
    commodity: "Paddy",
    quantity: 1000,
    required_quality: "Grade B+ or higher",
    max_price: 2400,
    delivery_location: "Durg Logistics Hub",
    coords: { lat: 21.1904, lng: 81.2849 },
    required_date: "2026-03-30",
    created_at: "2026-03-11"
  }
];

// Sample Buyer Offers
const INITIAL_OFFERS = [
  {
    offer_id: "OFF-2026-001",
    lot_id: "LOT-WHT-2026-0012",
    buyer_id: "BUY-001",
    buyer_name: "Patanjali Agro Industries Ltd",
    quantity: 120,
    price: 2580,
    total_amount: 309600,
    pickup_terms: "Buyer Pickup from Farm Gate",
    payment_terms: "Direct UPI payment within 24 hours of delivery",
    valid_until: "2026-03-20T23:59:59Z",
    status: "Pending"
  },
  {
    offer_id: "OFF-2026-002",
    lot_id: "LOT-WHT-2026-0012",
    buyer_id: "BUY-002",
    buyer_name: "ITC Chaupal Fresh Ltd",
    quantity: 120,
    price: 2540,
    total_amount: 304800,
    pickup_terms: "Seller Delivery to Durg Center (+ â‚¹25/Q freight bonus)",
    payment_terms: "Direct Transfer within 3 working days",
    valid_until: "2026-03-22T23:59:59Z",
    status: "Pending"
  }
];

// Sample Traded Ledger Transactions
const INITIAL_TRANSACTIONS = [
  {
    transaction_id: "TXN-2026-00891",
    lot_id: "LOT-PDY-2025-9912",
    buyer_id: "BUY-001",
    buyer_name: "Patanjali Agro Industries Ltd",
    seller_id: "USR-001",
    seller_name: "Rajesh Kumar",
    commodity: "Paddy",
    quantity: 200,
    price: 2350,
    amount: 470000,
    payment_status: "Paid",
    delivery_status: "Delivered",
    logistics_provider: "LOG-001",
    logistics_provider_name: "Kisan Transports Co.",
    logistics_cost: 6000,
    storage_cost: 0,
    dispute_id: "",
    delivery_history: [
      { status: "Requested", timestamp: "2026-03-01T09:00:00Z", remark: "Escrow payment locked by buyer." },
      { status: "Assigned", timestamp: "2026-03-01T11:30:00Z", remark: "Truck MH-04-1234 assigned by Kisan Transports." },
      { status: "Picked Up", timestamp: "2026-03-02T08:15:00Z", remark: "Cargo loaded from Bhatapara farm gate." },
      { status: "In Transit", timestamp: "2026-03-02T10:00:00Z", remark: "Vehicle passed NH-30 toll plaza." },
      { status: "Delivered", timestamp: "2026-03-02T16:45:00Z", remark: "Unloaded at Raipur Depot. Moisture verified 13.2%." }
    ],
    created_at: "2026-03-01T09:00:00Z"
  }
];

// Sample Active User Persona
const INITIAL_USER = {
  id: "USR-001",
  name: "Rajesh Kumar",
  role: "Farmer", // Farmer, FPO, Buyer, Logistics Provider, Admin
  phone: "+91 94012 34567",
  location: "Bhatapara, Baloda Bazar, Chhattisgarh",
  coords: { lat: 21.7200, lng: 81.9300 },
  bank_verified: true,
  upi_id: "rajesh.kumar@upi"
};

// Helper utilities for local storage state
function getStorageItem(key) {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  } catch (e) {
    console.error(`Error reading ${key} from LocalStorage:`, e);
    return null;
  }
}

function setStorageItem(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Error writing ${key} to LocalStorage:`, e);
  }
}

// Initialize seed database on app load
function initializeState() {
  const existingConfig = localStorage.getItem("agri_config");
  if (!existingConfig) {
    localStorage.setItem("agri_config", JSON.stringify(CONFIG));
  } else {
    const parsed = JSON.parse(existingConfig);
    parsed.env = {
      DATA_GOV_API_KEY: window.ENV?.DATA_GOV_API_KEY || parsed.env?.DATA_GOV_API_KEY || "",
      DATA_GOV_YIELD_RESOURCE_ID: window.ENV?.DATA_GOV_YIELD_RESOURCE_ID || parsed.env?.DATA_GOV_YIELD_RESOURCE_ID || "",
      BHUVAN_API_TOKEN: window.ENV?.BHUVAN_API_TOKEN || parsed.env?.BHUVAN_API_TOKEN || "",
      BHUVAN_LAYER_ID: window.ENV?.BHUVAN_LAYER_ID || parsed.env?.BHUVAN_LAYER_ID || "",
      OPENWEATHER_API_KEY: window.ENV?.OPENWEATHER_API_KEY || parsed.env?.OPENWEATHER_API_KEY || ""
    };
    parsed.apiEndpoints = CONFIG.apiEndpoints;
    localStorage.setItem("agri_config", JSON.stringify(parsed));
  }

  if (!localStorage.getItem("agri_user")) setStorageItem("agri_user", INITIAL_USER);
  if (!localStorage.getItem("agri_lots")) setStorageItem("agri_lots", INITIAL_LOTS);
  if (!localStorage.getItem("agri_demands")) setStorageItem("agri_demands", INITIAL_DEMANDS);
  if (!localStorage.getItem("agri_offers")) setStorageItem("agri_offers", INITIAL_OFFERS);
  if (!localStorage.getItem("agri_transactions")) setStorageItem("agri_transactions", INITIAL_TRANSACTIONS);
  if (!localStorage.getItem("agri_disputes")) setStorageItem("agri_disputes", []);
  if (!localStorage.getItem("agri_notifications")) setStorageItem("agri_notifications", []);
}

initializeState();

