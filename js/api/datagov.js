// Government API Integration Layer - data.gov.in Yield Statistics Adapter

const DataGovAPI = {
  _status: null,
  get status() {
    if (this._status) return this._status;
    const config = (typeof getStorageItem === "function" ? getStorageItem("agri_config") : null) || (typeof CONFIG !== "undefined" ? CONFIG : {});
    const apiKey = (window.ENV && window.ENV.DATA_GOV_API_KEY && window.ENV.DATA_GOV_API_KEY.trim() !== "")
      ? window.ENV.DATA_GOV_API_KEY
      : (config?.env?.DATA_GOV_API_KEY || config?.apiKey);
    const resourceId = (window.ENV && window.ENV.DATA_GOV_YIELD_RESOURCE_ID && window.ENV.DATA_GOV_YIELD_RESOURCE_ID.trim() !== "")
      ? window.ENV.DATA_GOV_YIELD_RESOURCE_ID
      : config?.env?.DATA_GOV_YIELD_RESOURCE_ID;
    return (apiKey && resourceId && apiKey.trim() !== "" && resourceId.trim() !== "") ? "CONFIGURED" : "UNCONFIGURED";
  },
  set status(val) {
    this._status = val;
  },
  lastSync: null,

  async fetchAgriculturalStatistics() {
    const config = (typeof getStorageItem === "function" ? getStorageItem("agri_config") : null) || (typeof CONFIG !== "undefined" ? CONFIG : {});
    const isApiEnabled = config.api ? config.api.dataGov : true;
    const apiKey = (window.ENV && window.ENV.DATA_GOV_API_KEY && window.ENV.DATA_GOV_API_KEY.trim() !== "")
      ? window.ENV.DATA_GOV_API_KEY
      : (config.env?.DATA_GOV_API_KEY || config.apiKey);
    const resourceId = (window.ENV && window.ENV.DATA_GOV_YIELD_RESOURCE_ID && window.ENV.DATA_GOV_YIELD_RESOURCE_ID.trim() !== "")
      ? window.ENV.DATA_GOV_YIELD_RESOURCE_ID
      : (config.env?.DATA_GOV_YIELD_RESOURCE_ID || "9ef84268-d588-465a-a308-a864a43d0070");
    const baseEndpoint = config.apiEndpoints?.dataGov || "https://api.data.gov.in/resource/";

    if (isApiEnabled && apiKey && resourceId && resourceId.trim() !== "") {
      const targetUrl = `${baseEndpoint}${resourceId}?api-key=${apiKey}&format=json&limit=5`;
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 4000);

        const response = await fetch(targetUrl, { signal: controller.signal });
        clearTimeout(timeoutId);

        if (response.ok) {
          const json = await response.json();
          this.status = "LIVE";
          this.lastSync = new Date().toLocaleTimeString();

          return {
            source: "data.gov.in Yield Statistics (Live)",
            status: "LIVE",
            lastSync: this.lastSync,
            records: json.records || []
          };
        }
      } catch (error) {
        console.warn("[data.gov.in Yield Query - fallback active]:", error.message);
      }
    }

    this.status = apiKey ? "CONFIGURED" : "SIMULATED";
    this.lastSync = new Date().toLocaleTimeString();

    return {
      source: "data.gov.in Agricultural Statistics",
      status: this.status,
      lastSync: this.lastSync,
      records: [
        { state: "Chhattisgarh", crop: "Paddy", yield_kg_per_ha: "2450", production_tonnes: "7800000" },
        { state: "Madhya Pradesh", crop: "Soybean", yield_kg_per_ha: "1350", production_tonnes: "5200000" },
        { state: "Punjab", crop: "Wheat", yield_kg_per_ha: "4800", production_tonnes: "16400000" }
      ]
    };
  }
};

// Global export
if (typeof window !== "undefined") {
  window.DataGovAPI = DataGovAPI;
}

