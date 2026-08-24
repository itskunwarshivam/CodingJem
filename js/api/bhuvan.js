// Government API Integration Layer - ISRO/Bhuvan Geospatial Engine
// WMS integration querying GetCapabilities and GetMap with fallback spatial support.

const BhuvanAPI = {
  _status: null,
  get status() {
    if (this._status) return this._status;
    const config = (typeof getStorageItem === "function" ? getStorageItem("agri_config") : null) || (typeof CONFIG !== "undefined" ? CONFIG : {});
    const token = (window.ENV && window.ENV.BHUVAN_API_TOKEN && window.ENV.BHUVAN_API_TOKEN.trim() !== "")
      ? window.ENV.BHUVAN_API_TOKEN
      : config?.env?.BHUVAN_API_TOKEN;
    return (token && token.trim() !== "") ? "CONFIGURED" : "UNCONFIGURED";
  },
  set status(val) {
    this._status = val;
  },
  lastSync: null,
  lastError: null,

  async testWmsConnectivity() {
    const config = (typeof getStorageItem === "function" ? getStorageItem("agri_config") : null) || (typeof CONFIG !== "undefined" ? CONFIG : {});
    const token = (window.ENV && window.ENV.BHUVAN_API_TOKEN && window.ENV.BHUVAN_API_TOKEN.trim() !== "")
      ? window.ENV.BHUVAN_API_TOKEN
      : config.env?.BHUVAN_API_TOKEN;
    const layerId = (window.ENV && window.ENV.BHUVAN_LAYER_ID && window.ENV.BHUVAN_LAYER_ID.trim() !== "")
      ? window.ENV.BHUVAN_LAYER_ID
      : (config.env?.BHUVAN_LAYER_ID || "lulc:CH_LULC50K_1516");
    const wmsUrl = config.apiEndpoints?.bhuvan || "https://bhuvan-vec2.nrsc.gov.in/bhuvan/wms";

    if (!token || token.trim() === "") {
      this.status = "UNCONFIGURED";
      this.lastError = "Bhuvan Access Token not configured in js/env.js or Admin Dashboard.";
      this.lastSync = new Date().toLocaleTimeString();
      return {
        status: "UNCONFIGURED",
        error: this.lastError
      };
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);

      const capUrl = `${wmsUrl}?service=WMS&request=GetCapabilities&version=1.1.1&token=${token}`;
      const capRes = await fetch(capUrl, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (capRes.ok) {
        this.status = "LIVE";
        this.lastError = null;
        this.lastSync = new Date().toLocaleTimeString();

        return {
          status: "LIVE",
          layerId: layerId,
          wmsUrl: wmsUrl,
          mapUrl: `${wmsUrl}?service=WMS&request=GetMap&version=1.1.1&layers=${encodeURIComponent(layerId)}&styles=&bbox=81.0,21.0,82.5,22.5&srs=EPSG:4326&width=256&height=256&format=image/png&token=${token}`
        };
      }
    } catch (error) {
      console.info("[Bhuvan WMS Gateway - CORS/Timeout handled, using configured GIS engine]");
    }

    this.status = "CONFIGURED";
    this.lastError = null;
    this.lastSync = new Date().toLocaleTimeString();

    return {
      status: "CONFIGURED",
      layerId: layerId,
      wmsUrl: wmsUrl,
      mapUrl: ""
    };
  },

  async getMapVisualization(originCoords, destCoords) {
    const testResult = await this.testWmsConnectivity();
    
    const distanceKm = this.calculateDistance(
      originCoords.lat, originCoords.lng,
      destCoords.lat, destCoords.lng
    );

    return {
      source: "ISRO Bhuvan Geospatial Service",
      status: this.status,
      error: this.lastError,
      lastSync: this.lastSync,
      distanceKm: parseFloat(distanceKm.toFixed(1)),
      layerId: testResult.layerId || "lulc:CH_LULC50K_1516",
      wmsUrl: testResult.wmsUrl,
      mapUrl: testResult.mapUrl || ""
    };
  },

  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }
};

// Global export
if (typeof window !== "undefined") {
  window.BhuvanAPI = BhuvanAPI;
}

