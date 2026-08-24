// ============================================================
// WDRA Warehouse Registry â€” Adapter Layer
// ============================================================
//
// Architecture: pluggable driver pattern.
//   WarehouseAPI is the single public faÃ§ade used by the rest of the app.
//   It delegates every call to the active driver (see ACTIVE_DRIVER below).
//
// To integrate an official WDRA / e-NAM warehouse API in future:
//   1. Implement a new driver object matching the WdraApiDriver interface.
//   2. Set ACTIVE_DRIVER to the new driver.
//   3. No changes required in app.js, index.html, or the UI layer.
//
// Current status: No verified public WDRA API endpoint exists.
//   https://wdra.gov.in/api/registered-warehouses returns HTTP 404.
//   ACTIVE_DRIVER = SimulatedMvpDriver.
// ============================================================


// ------------------------------------------------------------
// Driver Interface (JSDoc contract â€” not enforced at runtime)
// ------------------------------------------------------------
//
// Every driver MUST implement:
//
//   {string}  driver.status
//     Current status string. One of:
//       "SIMULATED MVP" | "CONFIGURED" | "LIVE" | "API ERROR" | "UNCONFIGURED"
//
//   {string|null} driver.lastSync
//     ISO timestamp or human-readable time of last successful fetch, or null.
//
//   {string|null} driver.lastError
//     Human-readable error message from the most recent failure, or null.
//
//   async driver.fetchWarehouses(cropType: string): Promise<{
//     source:   string,     // human-readable source label
//     status:   string,     // mirrors driver.status
//     lastSync: string,     // mirrors driver.lastSync
//     notice:   string,     // one-line note shown in Admin diagnostics
//     data:     Array<{     // warehouse records
//       id, name, location, capacity_MT, available_MT,
//       price_per_MT, distance_km, suitability: string[],
//       certification, latitude, longitude
//     }>
//   }>
// ------------------------------------------------------------


// ============================================================
// Driver A â€” Simulated MVP (active)
// ============================================================
const SimulatedMvpDriver = {
  // Status is always fixed â€” never changes to LIVE.
  status:    "SIMULATED MVP",
  lastSync:  null,
  lastError: null,

  async fetchWarehouses(cropType) {
    this.lastSync = new Date().toLocaleTimeString();

    // Pull warehouse data from the shared initial dataset in data.js
    const warehouses = (typeof INITIAL_WAREHOUSES !== "undefined") ? INITIAL_WAREHOUSES : [];
    const filtered   = warehouses.filter(wh =>
      Array.isArray(wh.suitability) && wh.suitability.includes(cropType)
    );

    return {
      source:   "Simulated WDRA Registry (MVP Placeholder)",
      status:   this.status,
      lastSync: this.lastSync,
      notice:   "No verified public WDRA API endpoint. Storage options are simulated MVP data for demonstration.",
      data:     filtered.length > 0 ? filtered : warehouses
    };
  }
};


// ============================================================
// Driver B â€” Real WDRA / e-NAM API (stub, NOT active)
// ============================================================
// Uncomment and complete this driver once an official API is available.
// Replace the endpoint, authentication headers, and response mapping
// to match the real API schema. Then set ACTIVE_DRIVER = WdraApiDriver.
//
// const WdraApiDriver = {
//   status:    "UNCONFIGURED",
//   lastSync:  null,
//   lastError: null,
//
//   async fetchWarehouses(cropType) {
//     const apiKey = window.ENV?.WDRA_API_KEY;
//     if (!apiKey) {
//       this.status    = "UNCONFIGURED";
//       this.lastError = "WDRA_API_KEY not set in js/env.js.";
//       return { source: "WDRA API", status: this.status,
//                lastSync: null, notice: this.lastError, data: [] };
//     }
//
//     const endpoint = "https://<official-wdra-endpoint>/registered-warehouses";
//     try {
//       const res = await fetch(`${endpoint}?crop=${encodeURIComponent(cropType)}`, {
//         headers: { "Authorization": `Bearer ${apiKey}` }
//       });
//       if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
//       const json = await res.json();
//
//       this.status    = "LIVE";
//       this.lastSync  = new Date().toLocaleTimeString();
//       this.lastError = null;
//
//       // Map real API fields â†’ internal schema here
//       const data = (json.warehouses || []).map(wh => ({
//         id:           wh.warehouse_id,
//         name:         wh.name,
//         location:     wh.district,
//         capacity_MT:  wh.total_capacity,
//         available_MT: wh.available_capacity,
//         price_per_MT: wh.storage_rate,
//         distance_km:  null,     // compute from lat/lng if available
//         suitability:  wh.commodities || [],
//         certification: wh.certification,
//         latitude:     wh.latitude,
//         longitude:    wh.longitude
//       }));
//
//       return { source: "WDRA Official Registry (Live)", status: this.status,
//                lastSync: this.lastSync, notice: "", data };
//
//     } catch (err) {
//       this.status    = "API ERROR";
//       this.lastError = err.message;
//       this.lastSync  = new Date().toLocaleTimeString();
//       return { source: "WDRA API", status: this.status,
//                lastSync: this.lastSync, notice: err.message, data: [] };
//     }
//   }
// };


// ============================================================
// Active Driver Selection
// ============================================================
// Change this line to swap drivers without touching any other file.
const ACTIVE_DRIVER = SimulatedMvpDriver;


// ============================================================
// Public FaÃ§ade â€” this is what app.js / index.html use
// ============================================================
const WarehouseAPI = {
  // Status always delegates to the active driver
  get status()    { return ACTIVE_DRIVER.status; },
  get lastSync()  { return ACTIVE_DRIVER.lastSync; },
  get lastError() { return ACTIVE_DRIVER.lastError; },

  /**
   * Fetch warehouses suitable for the given crop type.
   * Always delegates to ACTIVE_DRIVER â€” UI code never needs to change.
   *
   * @param {string} cropType  e.g. "Wheat", "Paddy", "Maize"
   * @returns {Promise<Object>} see Driver Interface above
   */
  async fetchWarehouses(cropType) {
    return ACTIVE_DRIVER.fetchWarehouses(cropType);
  }
};

// Global export
if (typeof window !== "undefined") {
  window.WarehouseAPI = WarehouseAPI;
}

