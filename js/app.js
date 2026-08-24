// CodingJem Central Application Controller
// Manages view routing, state mutations, matching algorithms, OpenWeather & data.gov.in Mandi API integrations.

document.addEventListener("DOMContentLoaded", () => {
  App.init();
});

const App = {
  activeRole: "Farmer",
  activeTab: "overview",
  selectedCommodity: "Wheat",
  selectedWarehouse: null,
  
  init() {
    // Guard: redirect to auth.html if not registered
    AuthManager.guard();

    this.loadState();
    this.bindEvents();
    this.refreshAllDashboards();
    NotificationCenter.init();

    // Populate header user chip with registered user info
    const user = AuthManager.getCurrentUser();
    if (user) {
      this.updateHeaderUserDisplay(user);
    }

    setTimeout(() => {
      const u = AuthManager.getCurrentUser();
      NotificationCenter.trigger(
        "Welcome to CodingJem",
        `Logged in as ${u ? u.name : 'User'} (${u ? u.role : 'Farmer'}). Regional Mandi rates active for ${u ? u.state : 'your location'}.`,
        "info"
      );
    }, 800);

    // Run Bhuvan WMS connectivity test in background
    BhuvanAPI.testWmsConnectivity().then(() => {
      this.updateGovApiStatusPanel();
    }).catch(() => {
      this.updateGovApiStatusPanel();
    });
  },

  loadState() {
    const user = AuthManager.getCurrentUser();
    if (user) {
      this.activeRole = user.role || "Farmer";
      this.selectedCommodity = user.commodity || "Wheat";
      document.body.className = `role-${this.activeRole.toLowerCase().replace(" ", "-")}`;

      const defaultTabs = {
        "Farmer": "overview",
        "FPO": "overview",
        "Buyer": "marketplace",
        "Logistics Provider": "jobs",
        "Admin": "admin-overview"
      };
      this.activeTab = defaultTabs[this.activeRole] || "overview";
    }

    this.updateWeightsUI();
    this.updateEnvUI();
  },

  bindEvents() {
    document.querySelectorAll(".sidebar-nav a").forEach(link => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const tab = e.currentTarget.getAttribute("data-tab");
        this.switchTab(tab);
      });
    });

    const commSelect = document.getElementById("market-commodity-select");
    if (commSelect) {
      commSelect.addEventListener("change", (e) => {
        this.selectedCommodity = e.target.value;
        this.renderMarketIntelligence();
      });
    }
  },

  updateHeaderUserDisplay(user) {
    if (!user) return;
    const avatarEl = document.getElementById("header-user-avatar");
    const nameEl = document.getElementById("header-user-name");
    const roleBadgeEl = document.getElementById("header-user-role-badge");
    const locEl = document.getElementById("header-user-location");

    if (avatarEl) {
      if (user.avatar_url && user.avatar_url.startsWith("data:image")) {
        avatarEl.innerHTML = `<img src="${user.avatar_url}" style="width:26px;height:26px;border-radius:50%;object-fit:cover;vertical-align:middle;">`;
      } else {
        avatarEl.textContent = user.avatar_url || (user.role === "Farmer" ? "ðŸ‘¨â€ðŸŒ¾" : (user.role === "Buyer" ? "ðŸ¢" : (user.role === "FPO" ? "ðŸ¤" : (user.role === "Logistics Provider" ? "ðŸš›" : "âš™ï¸"))));
      }
    }
    if (nameEl) nameEl.textContent = user.name || "User";
    if (roleBadgeEl) roleBadgeEl.textContent = user.role || "Farmer";
    if (locEl) locEl.textContent = `Â· ${user.district || 'District'}, ${user.state || 'State'}`;
  },

  // ----------------------------------------------------
  // Profile & Role Management Modal (Max 2 Name & Role Changes)
  // ----------------------------------------------------
  tempAvatar: null,

  openEditProfileModal() {
    const user = AuthManager.getCurrentUser();
    if (!user) return;

    this.tempAvatar = user.avatar_url || "ðŸ‘¨â€ðŸŒ¾";
    this.renderAvatarPreview(this.tempAvatar);

    // Name & Quota (Max 2)
    const nameInput = document.getElementById("profile-name");
    const nameQuota = document.getElementById("profile-name-quota");
    const nameChangesUsed = user.name_change_count || 0;
    const nameChangesLeft = Math.max(0, 2 - nameChangesUsed);

    if (nameInput) {
      nameInput.value = user.name || "";
      nameInput.disabled = (nameChangesLeft === 0);
    }
    if (nameQuota) {
      nameQuota.textContent = `Changes remaining: ${nameChangesLeft}/2`;
      nameQuota.className = `quota-badge ${nameChangesLeft === 0 ? 'locked' : ''}`;
    }

    // Role & Quota (Max 2)
    const roleSelect = document.getElementById("profile-role");
    const roleQuota = document.getElementById("profile-role-quota");
    const roleChangesUsed = user.role_change_count || 0;
    const roleChangesLeft = Math.max(0, 2 - roleChangesUsed);

    if (roleSelect) {
      roleSelect.value = user.role || "Farmer";
      roleSelect.disabled = (roleChangesLeft === 0);
    }
    if (roleQuota) {
      roleQuota.textContent = `Role shifts remaining: ${roleChangesLeft}/2`;
      roleQuota.className = `quota-badge ${roleChangesLeft === 0 ? 'locked' : ''}`;
    }

    // Email (Unlimited)
    const emailInput = document.getElementById("profile-email");
    if (emailInput) emailInput.value = user.email || "";

    // Mobile (Readonly)
    const mobileInput = document.getElementById("profile-mobile");
    if (mobileInput) mobileInput.value = user.mobile || "";

    // Commodity (Unlimited)
    const commSelect = document.getElementById("profile-commodity");
    if (commSelect) commSelect.value = user.commodity || "Wheat";

    // State & District (Unlimited)
    this.populateProfileStates(user.state, user.district);

    // Clear messages
    const errEl = document.getElementById("profile-modal-error");
    const succEl = document.getElementById("profile-modal-success");
    if (errEl) errEl.style.display = "none";
    if (succEl) succEl.style.display = "none";

    const modal = document.getElementById("profile-modal");
    if (modal) modal.style.display = "block";
  },

  closeEditProfileModal() {
    const modal = document.getElementById("profile-modal");
    if (modal) modal.style.display = "none";
  },

  populateProfileStates(selectedState, selectedDistrict) {
    const sel = document.getElementById("profile-state");
    if (!sel) return;

    const statesList = (typeof GeoData !== "undefined" && GeoData.states)
      ? GeoData.states
      : (window.GeoData ? window.GeoData.states : []);

    sel.innerHTML = '<option value="">â€” Select State â€”</option>';
    statesList.forEach(s => {
      const opt = document.createElement("option");
      opt.value = s.name;
      opt.textContent = s.name;
      if (s.name === selectedState) opt.selected = true;
      sel.appendChild(opt);
    });

    const distInput = document.getElementById("profile-district");
    if (distInput) distInput.value = selectedDistrict || "";
    this.onProfileStateChange();
  },

  onProfileStateChange() {
    const state = document.getElementById("profile-state")?.value;
    const getDistricts = (typeof GeoData !== "undefined" && GeoData.getDistricts)
      ? GeoData.getDistricts.bind(GeoData)
      : (window.GeoData?.getDistricts || (() => []));

    const districts = getDistricts(state);
    const dl = document.getElementById("profile-district-list");
    if (dl) {
      dl.innerHTML = "";
      districts.forEach(d => {
        const opt = document.createElement("option");
        opt.value = d;
        dl.appendChild(opt);
      });
    }
  },

  setAvatarPreset(emoji) {
    this.tempAvatar = emoji;
    this.renderAvatarPreview(emoji);
  },

  handlePhotoUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert("Image is too large. Please select an image under 2MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      this.tempAvatar = e.target.result;
      this.renderAvatarPreview(this.tempAvatar);
    };
    reader.readAsDataURL(file);
  },

  renderAvatarPreview(avatar) {
    const preview = document.getElementById("profile-avatar-preview");
    if (!preview) return;

    if (avatar && avatar.startsWith("data:image")) {
      preview.innerHTML = `<img src="${avatar}" style="width:100%;height:100%;object-fit:cover;">`;
    } else {
      preview.textContent = avatar || "ðŸ‘¨â€ðŸŒ¾";
    }
  },

  async saveProfileChanges() {
    const user = AuthManager.getCurrentUser();
    if (!user) return;

    const name = document.getElementById("profile-name")?.value.trim();
    const role = document.getElementById("profile-role")?.value;
    const email = document.getElementById("profile-email")?.value.trim();
    const state = document.getElementById("profile-state")?.value;
    const district = document.getElementById("profile-district")?.value.trim();
    const commodity = document.getElementById("profile-commodity")?.value;

    const errEl = document.getElementById("profile-modal-error");
    const succEl = document.getElementById("profile-modal-success");
    const btn = document.getElementById("btn-save-profile");

    if (errEl) errEl.style.display = "none";
    if (succEl) succEl.style.display = "none";

    if (!name) {
      if (errEl) { errEl.textContent = "Full name cannot be blank."; errEl.style.display = "block"; }
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      if (errEl) { errEl.textContent = "Please enter a valid email address."; errEl.style.display = "block"; }
      return;
    }
    if (!state) {
      if (errEl) { errEl.textContent = "Please select your state."; errEl.style.display = "block"; }
      return;
    }
    if (!district) {
      if (errEl) { errEl.textContent = "Please enter your district name."; errEl.style.display = "block"; }
      return;
    }

    if (btn) { btn.disabled = true; btn.textContent = "Saving..."; }

    const updatePayload = {
      name: name,
      role: role,
      email: email,
      state: state,
      district: district,
      commodity: commodity,
      avatar_url: this.tempAvatar || user.avatar_url
    };

    const res = await AuthManager.updateProfile(updatePayload);

    if (btn) { btn.disabled = false; btn.textContent = "Save Profile Updates"; }

    if (!res.success) {
      if (errEl) { errEl.textContent = res.error || "Failed to update profile."; errEl.style.display = "block"; }
      return;
    }

    if (succEl) {
      succEl.textContent = "âœ“ Profile updated successfully!";
      succEl.style.display = "block";
    }

    // Update App State
    this.activeRole = res.user.role;
    this.selectedCommodity = res.user.commodity || "Wheat";
    document.body.className = `role-${this.activeRole.toLowerCase().replace(" ", "-")}`;

    this.updateHeaderUserDisplay(res.user);

    NotificationCenter.trigger(
      "Profile Updated",
      `Profile saved. Name: ${res.user.name}, Role: ${res.user.role} (${2 - (res.user.role_change_count || 0)} role shifts left).`,
      "success"
    );

    const defaultTabs = {
      "Farmer": "overview",
      "FPO": "overview",
      "Buyer": "marketplace",
      "Logistics Provider": "jobs",
      "Admin": "admin-overview"
    };
    this.switchTab(defaultTabs[this.activeRole] || "overview");
    this.refreshAllDashboards();

    setTimeout(() => {
      this.closeEditProfileModal();
    }, 700);
  },

  switchTab(tabId) {
    this.activeTab = tabId;
    
    document.querySelectorAll(".sidebar-nav a").forEach(link => {
      if (link.getAttribute("data-tab") === tabId) {
        link.classList.add("active");
      } else {
        link.classList.remove("active");
      }
    });

    document.querySelectorAll(".dashboard-panel").forEach(panel => {
      panel.classList.remove("active");
    });

    const activePanel = document.getElementById(`panel-${tabId}`);
    if (activePanel) {
      activePanel.classList.add("active");
    }

    this.refreshView(tabId);
  },

  refreshAllDashboards() {
    this.refreshView(this.activeTab);
    this.updateNotificationBadge();
    this.updateGovApiStatusPanel();
  },

  refreshView(tabId) {
    switch (tabId) {
      case "overview":
        this.renderFarmerOverview();
        break;
      case "market-intel":
        this.renderMarketIntelligence();
        break;
      case "lots":
        this.renderMyLots();
        break;
      case "offers":
        this.renderOffers();
        break;
      case "storage":
        this.renderStorageMarketplace();
        break;
      case "logistics":
        this.renderLogisticsRequests();
        break;
      case "payments":
        this.renderPayments();
        break;
      case "grievances":
        this.renderGrievances();
        break;
      case "marketplace":
        this.renderBuyerMarketplace();
        break;
      case "buyer-demands":
        this.renderBuyerDemands();
        break;
      case "buyer-offers":
        this.renderBuyerOffers();
        break;
      case "buyer-transactions":
        this.renderBuyerTransactions();
        break;
      case "jobs":
        this.renderLogisticsJobs();
        break;
      case "tracking":
        this.renderLogisticsTracking();
        break;
      case "admin-overview":
        this.renderAdminOverview();
        break;
      case "admin-transactions":
        this.renderAdminTransactions();
        break;
      case "admin-disputes":
        this.renderAdminDisputes();
        break;
      case "admin-users":
        this.renderAdminUsers();
        break;
      case "admin-data":
        this.updateEnvUI();
        this.renderAdminMarketData();
        break;
      case "admin-matching":
        this.updateWeightsUI();
        break;
    }
  },

  // ----------------------------------------------------
  // Farmer Persona Dashboards Renderers
  // ----------------------------------------------------

  async renderFarmerOverview() {
    const commodity = this.selectedCommodity || "Wheat";
    
    // 1. Fetch live market data using Agmarknet adapter
    const mandiResult = await AgmarknetAPI.fetchMandiPrices(commodity);
    const hasMandiData = mandiResult.data && mandiResult.data.length > 0;
    
    let avgModalPrice = 0;
    let firstMandi = { modal: "N/A", trend: 0 };

    if (hasMandiData) {
      const sumModal = mandiResult.data.reduce((acc, item) => acc + item.modal, 0);
      avgModalPrice = Math.round(sumModal / mandiResult.data.length);
      firstMandi = {
        modal: avgModalPrice,
        trend: mandiResult.data[0].trend || 1.8
      };
    }

    // 2. Fetch local weather using registered user's coordinates
    const user = AuthManager.getCurrentUser();
    const userLat = user?.lat || 22.5;
    const userLng = user?.lng || 78.5;
    const weatherResult = await OpenWeatherAPI.fetchWeatherAlerts(userLat, userLng);
    const hasWeather = weatherResult.status === "LIVE" && weatherResult.weather;

    // Refresh header status badges after queries complete
    this.updateGovApiStatusPanel();

    // 3. Price Recommendation Engine
    let recommendation = "WAIT TO COMPARE";
    let recommendationClass = "rec-wait";
    let reasoning = "Comparing live Mandi rates across regional markets to determine optimal sales window.";

    if (hasWeather && hasMandiData) {
      const weather = weatherResult.weather;
      const trend = firstMandi.trend;

      if (weather.rainProbability > 70) {
        recommendation = "STORE & WAIT";
        recommendationClass = "rec-store";
        reasoning = `High probability of rainfall (${weather.rainProbability}%) predicted by OpenWeather. Storing crop inside dry warehouses is advised to prevent moisture dampening.`;
      } else if (trend > 0.5) {
        recommendation = "SELL NOW";
        recommendationClass = "rec-sell";
        reasoning = `Prices in local markets are holding strong with an average of â‚¹${avgModalPrice.toLocaleString()}/Q across ${mandiResult.data.length} live mandi markets. Demand is active; capitalize on immediate sales.`;
      } else {
        recommendation = "WAIT TO COMPARE";
        recommendationClass = "rec-wait";
        reasoning = "Prices are stabilizing. We recommend listing a Crop Lot and waiting 48 hours to compare institutional buyers' offers.";
      }
    }

    const targetEl = document.getElementById("farmer-overview-summary");
    if (!targetEl) return;

    // Weather Widget DOM
    let weatherWidgetHtml = `
      <div class="summary-card" style="min-width: 240px">
        <div class="card-label">OpenWeather Alert</div>
        <div class="weather-warning text-danger" style="margin-top: 5px;">
          âš  ${weatherResult.error || 'OpenWeather Key Unconfigured'}
        </div>
        <p class="font-xs font-muted margin-top">Set OPENWEATHER_API_KEY in Admin Panel to view live weather.</p>
      </div>
    `;

    if (hasWeather) {
      const w = weatherResult.weather;
      weatherWidgetHtml = `
        <div class="summary-card" style="min-width: 240px">
          <div class="card-label">OpenWeather Alert (Live)</div>
          <div class="weather-alert">
            <div class="weather-icon">ðŸŒ¤ï¸</div>
            <div>
              <div class="weather-title">${w.condition} (${w.temp}Â°C)</div>
              <div class="weather-desc">Humidity: ${w.humidity}% | Rain Chance: ${w.rainProbability}%</div>
            </div>
          </div>
          <p class="weather-warning">${w.warning}</p>
          <div class="font-xs font-muted margin-top" style="border-top: 1px solid var(--border-slate); padding-top: 4px;">
            ðŸ“ Location: ${user ? `${user.district}, ${user.state} (${user.lat.toFixed(2)}Â°N, ${user.lng.toFixed(2)}Â°E)` : 'Your Location'}
          </div>
        </div>
      `;
    }

    // Mandi Price Widget DOM
    let mandiWidgetHtml = `
      <div class="summary-card text-center" style="min-width: 200px">
        <div class="card-label">Avg Mandi Price</div>
        <div class="card-value text-danger" style="font-size: 1.1rem; margin-top: 10px;">âš  API Unavailable</div>
        <div class="font-xs font-muted margin-top">${mandiResult.error || 'No live price feed synced'}</div>
      </div>
    `;

    if (hasMandiData) {
      const topMarkets = mandiResult.data.slice(0, 2).map(m => m.market).join(", ");
      mandiWidgetHtml = `
        <div class="summary-card text-center" style="min-width: 220px">
          <div class="card-label">Avg Mandi Price (Live)</div>
          <div class="card-value">â‚¹${avgModalPrice.toLocaleString()}/Q</div>
          <div class="card-trend ${firstMandi.trend >= 0 ? 'trend-up' : 'trend-down'}">
            ${firstMandi.trend >= 0 ? 'â–²' : 'â–¼'} ${Math.abs(firstMandi.trend)}% (7-Day)
          </div>
          <div class="font-xs font-muted margin-top" style="border-top: 1px solid var(--border-slate); padding-top: 4px;">
            ðŸ“ Mandis: ${topMarkets}... (${mandiResult.data.length} Markets)
          </div>
        </div>
      `;
    }

    targetEl.innerHTML = `
      <div class="summary-card flex-1">
        <div class="card-label">Recommended Action (AI Engine)</div>
        <div class="recommendation-badge ${recommendationClass}">${recommendation}</div>
        <p class="recommendation-reason">${reasoning}</p>
        <div class="ai-meta">Source: data.gov.in Mandi + OpenWeather API</div>
      </div>
      ${mandiWidgetHtml}
      ${weatherWidgetHtml}
    `;

    const offers = getStorageItem("agri_offers") || [];
    const pendingLots = (getStorageItem("agri_lots") || []).filter(l => l.status === "Listed");
    const activeOffers = offers.filter(o => o.status === "Pending" && pendingLots.some(pl => pl.lot_id === o.lot_id));
    
    document.getElementById("active-offers-badge-count").textContent = activeOffers.length;
    
    const lotsListEl = document.getElementById("overview-lots-list");
    const lots = getStorageItem("agri_lots") || [];
    if (lotsListEl) {
      if (lots.length === 0) {
        lotsListEl.innerHTML = `<div class="empty-state">No active crop lots listed. Create one below to receive buyer bids!</div>`;
      } else {
        lotsListEl.innerHTML = lots.slice(0, 3).map(lot => `
          <div class="list-item">
            <div class="item-main">
              <span class="item-title">${lot.commodity} (${lot.variety})</span>
              <span class="item-subtitle">Lot ID: <span class="mono-code">${lot.lot_id}</span> | Quantity: ${lot.quantity} Q</span>
            </div>
            <div>
              <span class="badge status-${lot.status.toLowerCase().replace(" ", "-")}">${lot.status}</span>
            </div>
          </div>
        `).join("");
      }
    }

    if (hasMandiData) {
      ChartManager.renderPriceTrend("overview-trend-chart", commodity, mandiResult.data);
    } else {
      ChartManager.destroyChart("overview-trend-chart");
    }
  },

  async renderMarketIntelligence() {
    const commodity = this.selectedCommodity;
    const mandiResult = await AgmarknetAPI.fetchMandiPrices(commodity);
    const data = mandiResult.data;

    this.updateGovApiStatusPanel();

    const tbody = document.getElementById("mandi-prices-body");
    if (tbody) {
      if (!data || data.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="6" class="text-center font-muted padding-top padding-bottom">
              <div class="text-danger font-bold">âš  ${mandiResult.error || 'Mandi Price Feed Unavailable / Unconfigured'}</div>
              <div class="font-xs margin-top">Ensure DATA_GOV_API_KEY is configured in js/env.js or Admin Dashboard.</div>
            </td>
          </tr>
        `;
        ChartManager.destroyChart("intel-comparison-chart");
      } else {
        tbody.innerHTML = data.map(item => `
          <tr>
            <td><strong>${item.market}</strong></td>
            <td>â‚¹${item.min.toLocaleString()}</td>
            <td>â‚¹${item.max.toLocaleString()}</td>
            <td class="bold-text text-green">â‚¹${item.modal.toLocaleString()}</td>
            <td>${item.arrival} Q</td>
            <td class="${item.trend >= 0 ? 'trend-up' : 'trend-down'}">${item.trend >= 0 ? 'â–²' : 'â–¼'} ${Math.abs(item.trend)}%</td>
          </tr>
        `).join("");
        ChartManager.renderMandiComparison("intel-comparison-chart", data);
      }
    }

    const calcCommodityEl = document.getElementById("calc-commodity");
    if (calcCommodityEl) calcCommodityEl.textContent = commodity;
    
    this.calculateEstimatedRealization();
  },

  calculateEstimatedRealization() {
    const commodity = this.selectedCommodity;
    const qty = parseFloat(document.getElementById("calc-quantity")?.value || 50);
    const transportDistance = parseFloat(document.getElementById("calc-distance")?.value || 25);
    
    const mandiPrice = 2500;
    const totalMandiValue = mandiPrice * qty;

    const transportRate = 18; 
    const transportTotal = transportDistance * transportRate;
    
    const commission = Math.round(totalMandiValue * 0.02);
    
    const netTotal = totalMandiValue - transportTotal - commission;
    const netPerQ = (netTotal / qty).toFixed(1);

    document.getElementById("calc-gross-value").textContent = `â‚¹${totalMandiValue.toLocaleString()}`;
    document.getElementById("calc-transport-cost").textContent = `â‚¹${transportTotal.toLocaleString()}`;
    document.getElementById("calc-commission").textContent = `â‚¹${commission.toLocaleString()}`;
    document.getElementById("calc-net-realization").textContent = `â‚¹${netTotal.toLocaleString()}`;
    document.getElementById("calc-net-per-q").textContent = `â‚¹${netPerQ}/Q`;
  },

  renderMyLots() {
    const lots = getStorageItem("agri_lots") || [];
    const container = document.getElementById("my-lots-container");
    if (!container) return;

    if (lots.length === 0) {
      container.innerHTML = `<div class="empty-state">You have not registered any crop lots yet. Submit the form on the right to list one.</div>`;
      return;
    }

    container.innerHTML = lots.map(lot => {
      let qualityStr = "Pending Verification";
      if (lot.quality_grade && lot.quality_grade.grade) {
        qualityStr = `Grade ${lot.quality_grade.grade} (Moist: ${lot.quality_grade.moisture}%, FM: ${lot.quality_grade.foreignMatter}%)`;
      }
      
      return `
        <div class="crop-lot-card glass-panel">
          <div class="lot-header">
            <span class="lot-code">${lot.lot_id}</span>
            <span class="badge status-${lot.status.toLowerCase().replace(" ", "-")}">${lot.status}</span>
          </div>
          <div class="lot-body">
            <h3>${lot.commodity} (${lot.variety})</h3>
            <div class="lot-metrics">
              <div>Quantity: <strong>${lot.quantity} Q</strong></div>
              <div>Target Price: <strong>â‚¹${lot.expected_price}/Q</strong></div>
            </div>
            <div class="lot-quality-summary">
              Quality Assessment: <strong>${qualityStr}</strong>
            </div>
            <div class="lot-footer">
              <span>Harvested: ${lot.harvest_date}</span>
              ${lot.status === 'Listed' ? `<button class="btn btn-secondary btn-sm" onclick="App.deleteLot('${lot.lot_id}')">Withdraw</button>` : ''}
            </div>
          </div>
        </div>
      `;
    }).join("");
  },

  renderOffers() {
    const lots = getStorageItem("agri_lots") || [];
    const offers = getStorageItem("agri_offers") || [];
    const container = document.getElementById("offers-comparison-container");
    
    if (!container) return;

    const pendingLots = lots.filter(l => l.status === "Listed");

    if (pendingLots.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>No Crop Lots currently open for bids.</h3>
          <p>Please list a crop lot in "My Lots" to receive competitive offers from verified buyers.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = pendingLots.map(lot => {
      const lotOffers = offers.filter(o => o.lot_id === lot.lot_id && o.status === "Pending");
      
      let tableRows = `<tr><td colspan="7" class="text-center font-muted">Waiting for buyer offers on this lot...</td></tr>`;
      
      if (lotOffers.length > 0) {
        tableRows = lotOffers.map(offer => {
          const transportFee = offer.pickup_terms.includes("Seller Delivery") ? 1500 : 0;
          const netRealization = Math.round(offer.price - (transportFee / offer.quantity));
          
          return `
            <tr>
              <td>
                <strong>${offer.buyer_name}</strong>
                <div class="font-xs font-muted">UPI Pay Score: ${this.getBuyerPayScore(offer.buyer_id)}%</div>
              </td>
              <td class="bold-text">â‚¹${offer.price}/Q</td>
              <td>${offer.quantity} Q</td>
              <td>${offer.pickup_terms}</td>
              <td class="bold-text text-green">â‚¹${netRealization}/Q</td>
              <td>${offer.payment_terms}</td>
              <td>
                <button class="btn btn-primary btn-sm" onclick="App.acceptOffer('${offer.offer_id}')">Accept</button>
                <button class="btn btn-secondary btn-sm" onclick="App.rejectOffer('${offer.offer_id}')">Decline</button>
              </td>
            </tr>
          `;
        }).join("");
      }

      return `
        <div class="lot-offers-block glass-panel margin-bottom">
          <div class="lot-block-header flex justify-between align-center border-bottom padding-bottom margin-bottom">
            <h4>Bids for ${lot.commodity} (${lot.variety}) â€” ${lot.quantity} Quintals</h4>
            <span class="mono-code">${lot.lot_id}</span>
          </div>
          <table class="data-table">
            <thead>
              <tr>
                <th>Buyer</th>
                <th>Price/Q</th>
                <th>Quantity</th>
                <th>Logistics terms</th>
                <th>Est. Net Realization</th>
                <th>Payment Term</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${tableRows}
            </tbody>
          </table>
        </div>
      `;
    }).join("");
  },

  getBuyerPayScore(buyerId) {
    const buyers = INITIAL_BUYERS;
    const b = buyers.find(buyer => buyer.buyer_id === buyerId);
    return b ? b.payment_score : 90;
  },

  async renderStorageMarketplace() {
    const selectCrops = document.getElementById("storage-crop-select")?.value || "Wheat";
    
    const whResult = await WarehouseAPI.fetchWarehouses(selectCrops);
    const warehouses = whResult.data;

    const listEl = document.getElementById("warehouse-listings");
    if (!listEl) return;

    listEl.innerHTML = warehouses.map(wh => `
      <div class="warehouse-card glass-panel ${this.selectedWarehouse?.id === wh.id ? 'selected' : ''}" onclick="App.selectWarehouse('${wh.id}')">
        <div class="wh-header flex justify-between align-center margin-bottom">
          <h3>${wh.name}</h3>
          <span class="wh-rating">â˜… ${wh.rating}</span>
        </div>
        <div class="wh-body">
          <p class="font-xs margin-bottom">ðŸ“ Location: ${wh.location}</p>
          <div class="wh-metrics flex gap-4 margin-bottom">
            <div>Daily Storage: <strong>â‚¹${wh.cost}/Q</strong></div>
            <div>Available Space: <strong>${wh.available}%</strong></div>
          </div>
          <div class="font-xs font-muted">Capacity: ${wh.capacity} MT | Suitability: ${wh.suitability.join(", ")}</div>
          <div class="font-xs text-amber margin-top border-top padding-top">Tag: ${wh.data_type || 'SIMULATED MVP DATA'}</div>
        </div>
      </div>
    `).join("");

    this.calculateStorageROI();
  },

  selectWarehouse(whId) {
    const warehouses = INITIAL_WAREHOUSES;
    this.selectedWarehouse = warehouses.find(w => w.id === whId);
    
    this.renderStorageMarketplace();
  },

  calculateStorageROI() {
    const roiPanel = document.getElementById("storage-roi-output");
    if (!roiPanel) return;

    if (!this.selectedWarehouse) {
      roiPanel.innerHTML = `<div class="empty-state">Select a warehouse on the left to compute Storage ROI feasibility.</div>`;
      return;
    }

    const wh = this.selectedWarehouse;
    const commodity = document.getElementById("storage-crop-select")?.value || "Wheat";
    
    const mandiPrice = 2450;
    const futureExpectedPrice = Math.round(mandiPrice * 1.07);
    const storageDurationDays = 30;
    
    const storageCostPerQ = wh.cost * storageDurationDays;
    const additionalLogistics = 15;
    
    const sellNowNet = mandiPrice;
    const storeNet = futureExpectedPrice - storageCostPerQ - additionalLogistics;
    const potentialBenefit = storeNet - sellNowNet;

    let recommendation = "SELL NOW";
    let recommendationClass = "text-danger";
    let alertTip = "Storage costs exceed future price increase. Selling immediately yields a higher net return.";

    if (potentialBenefit > 0) {
      recommendation = "STORE & WAIT";
      recommendationClass = "text-green";
      alertTip = "Stashing inventory is highly viable. Future expected price gains comfortably cover storage fees, yielding extra profits.";
    }

    roiPanel.innerHTML = `
      <div class="roi-results-grid">
        <div class="roi-item margin-bottom flex justify-between font-xs">
          <span class="roi-lbl font-muted">Current Sell Net:</span>
          <span class="roi-val font-bold">â‚¹${sellNowNet}/Q</span>
        </div>
        <div class="roi-item margin-bottom flex justify-between font-xs">
          <span class="roi-lbl font-muted">Future Sell Net (30 Days):</span>
          <span class="roi-val font-bold">â‚¹${storeNet}/Q</span>
        </div>
        <div class="roi-item margin-bottom flex justify-between font-xs">
          <span class="roi-lbl font-muted">Storage Fee (30 Days):</span>
          <span class="roi-val font-bold">â‚¹${storageCostPerQ}/Q</span>
        </div>
        <div class="roi-item margin-bottom flex justify-between font-xs">
          <span class="roi-lbl font-muted">Additional Logistics:</span>
          <span class="roi-val font-bold">â‚¹${additionalLogistics}/Q</span>
        </div>
      </div>

      <div class="roi-verdict border-top margin-top padding-top">
        <div class="verdict-title">ROI Verdict: <span class="${recommendationClass} font-bold">${recommendation}</span></div>
        <div class="verdict-benefit font-xs margin-top">Estimated Net Difference: <span class="font-bold">${potentialBenefit >= 0 ? '+' : ''}â‚¹${potentialBenefit}/Q</span></div>
        <p class="font-xs font-muted margin-top">${alertTip}</p>
      </div>

      <div class="chart-container" style="height: 150px; margin-top: 15px;">
        <canvas id="storage-roi-canvas"></canvas>
      </div>
    `;

    ChartManager.renderStorageComparison("storage-roi-canvas", {
      sellNowNet,
      storeNet
    });
  },

  renderLogisticsRequests() {
    const txns = getStorageItem("agri_transactions") || [];
    const container = document.getElementById("logistics-requests-body");
    if (!container) return;

    if (txns.length === 0) {
      container.innerHTML = `<tr><td colspan="7" class="text-center font-muted">No logistics requests registered yet.</td></tr>`;
      return;
    }

    container.innerHTML = txns.map(txn => {
      let actionBtn = "";
      if (txn.delivery_status === "Requested") {
        actionBtn = `<span class="badge status-pending">Awaiting Assignment</span>`;
      } else {
        actionBtn = `<button class="btn btn-secondary btn-sm" onclick="App.viewLogisticsTracking('${txn.transaction_id}')">Track Vehicle</button>`;
      }

      return `
        <tr>
          <td><span class="mono-code">${txn.transaction_id}</span></td>
          <td><strong>${txn.commodity}</strong> (${txn.quantity} Q)</td>
          <td>${txn.buyer_name}</td>
          <td>${txn.logistics_provider_name || 'Unassigned'}</td>
          <td>â‚¹${txn.logistics_cost}</td>
          <td><span class="badge status-${txn.delivery_status.toLowerCase().replace(" ", "-")}">${txn.delivery_status}</span></td>
          <td>${actionBtn}</td>
        </tr>
      `;
    }).join("");
  },

  viewLogisticsTracking(txnId) {
    this.switchRole("Logistics Provider");
    this.switchTab("tracking");
    const trackInput = document.getElementById("tracking-id-input");
    if (trackInput) {
      trackInput.value = txnId;
      document.getElementById("track-btn").click();
    }
  },

  renderPayments() {
    const txns = getStorageItem("agri_transactions") || [];
    const tbody = document.getElementById("payments-body");
    if (!tbody) return;

    if (txns.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" class="text-center font-muted">No payments logged.</td></tr>`;
      return;
    }

    tbody.innerHTML = txns.map(txn => {
      let actionBtn = "";
      if (txn.payment_status === "Paid") {
        actionBtn = `<span class="badge status-delivered">Complete</span>`;
      } else if (txn.payment_status === "Disputed") {
        actionBtn = `<span class="badge status-disputed">Disputed</span>`;
      } else {
        actionBtn = `
          <button class="btn btn-secondary btn-sm" onclick="App.raiseDisputePrompt('${txn.transaction_id}')">Raise Dispute</button>
        `;
      }

      return `
        <tr>
          <td><span class="mono-code">${txn.transaction_id}</span></td>
          <td>${txn.commodity}</td>
          <td>${txn.quantity} Q</td>
          <td class="bold-text">â‚¹${txn.amount.toLocaleString()}</td>
          <td>${txn.buyer_name}</td>
          <td>${txn.delivery_status}</td>
          <td><span class="badge status-${txn.payment_status.toLowerCase()}">${txn.payment_status}</span></td>
          <td>${actionBtn}</td>
        </tr>
      `;
    }).join("");
  },

  renderGrievances() {
    const disputes = getStorageItem("agri_disputes") || [];
    const tbody = document.getElementById("grievances-body");
    if (!tbody) return;

    if (disputes.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center font-muted">No disputes filed.</td></tr>`;
      return;
    }

    tbody.innerHTML = disputes.map(d => `
      <tr>
        <td><span class="mono-code">${d.dispute_id}</span></td>
        <td><span class="mono-code">${d.transaction_id}</span></td>
        <td><strong>${d.raised_by}</strong></td>
        <td><span class="badge status-${d.status.toLowerCase().replace(" ", "-")}">${d.status}</span></td>
        <td>${d.reason}: ${d.details}</td>
        <td>${d.resolution_detail || '<span class="font-muted">Under Review</span>'}</td>
      </tr>
    `).join("");
  },

  // ----------------------------------------------------
  // Buyer Persona Dashboards Renderers
  // ----------------------------------------------------

  async renderBuyerMarketplace() {
    const lots = getStorageItem("agri_lots") || [];
    const grid = document.getElementById("buyer-lots-grid");
    if (!grid) return;

    const activeLots = lots.filter(l => l.status === "Listed");

    if (activeLots.length === 0) {
      grid.innerHTML = `<div class="empty-state">No farmer lots currently listed on the marketplace. Check back later!</div>`;
      return;
    }

    const renderedLots = await Promise.all(activeLots.map(async lot => {
      const matchDetails = await this.calculateMatchScore(lot);
      const bmap = matchDetails.bhuvanMap;

      // Build Bhuvan map section â€” only show LIVE tile when WMS request actually succeeded
      let bhuvanSection = "";
      if (bmap.status === "LIVE" && bmap.mapUrl) {
        bhuvanSection = `
          <div class="lot-bhuvan-map margin-top">
            <div class="map-label">ðŸ›° ISRO/Bhuvan WMS <span class="badge status-live">LIVE</span></div>
            <img src="${bmap.mapUrl}" alt="Bhuvan WMS Tile" style="width:100%;border-radius:6px;margin-top:6px;" onerror="this.style.display='none'">
            <div class="map-desc font-xs font-muted margin-top">Distance: ${bmap.distanceKm} km Â· Layer: ${bmap.layerId}</div>
          </div>`;
      } else if (bmap.status === "API ERROR") {
        bhuvanSection = `
          <div class="lot-bhuvan-map margin-top">
            <div class="map-label">ðŸ›° ISRO/Bhuvan WMS <span class="badge status-api-error">API ERROR</span></div>
            <div class="font-xs" style="color:var(--red-accent);margin-top:4px;">âš  ${bmap.error || 'WMS request failed'}</div>
            <div class="map-desc font-xs font-muted">Distance (Haversine): ${bmap.distanceKm} km</div>
          </div>`;
      } else if (bmap.status === "UNCONFIGURED") {
        bhuvanSection = `
          <div class="lot-bhuvan-map margin-top">
            <div class="map-label">ðŸ›° ISRO/Bhuvan WMS <span class="badge status-pending">UNCONFIGURED</span></div>
            <div class="font-xs font-muted margin-top">Set BHUVAN_API_TOKEN in js/env.js to enable WMS maps.</div>
            <div class="map-desc font-xs font-muted">Distance (Haversine): ${bmap.distanceKm} km</div>
          </div>`;
      } else {
        bhuvanSection = `
          <div class="lot-bhuvan-map margin-top">
            <div class="map-label">ðŸ›° ISRO/Bhuvan WMS <span class="badge status-pending">CONNECTINGâ€¦</span></div>
            <div class="map-desc font-xs font-muted">Distance (Haversine): ${bmap.distanceKm} km</div>
          </div>`;
      }

      return `
        <div class="crop-lot-card glass-panel">
          <div class="lot-header">
            <span class="lot-code">${lot.lot_id}</span>
            <div class="match-score-badge">Match: <strong>${matchDetails.score}%</strong></div>
          </div>
          <div class="lot-body">
            <h3>${lot.commodity} (${lot.variety})</h3>
            <div class="lot-metrics">
              <div>Qty: <strong>${lot.quantity} Q</strong></div>
              <div>Asking: <strong>â‚¹${lot.expected_price}/Q</strong></div>
            </div>
            
            <div class="quality-pills margin-top">
              <span class="grade-pill">Grade ${lot.quality_grade.grade}</span>
              <span class="metric-pill">Moist: ${lot.quality_grade.moisture}%</span>
              <span class="metric-pill">Impurities: ${lot.quality_grade.foreignMatter}%</span>
            </div>

            ${bhuvanSection}

            <div class="lot-action border-top margin-top padding-top flex justify-between align-center">
              <span class="font-xs font-muted">${lot.owner_name} (âœ“ Verified Farmer)</span>
              <button class="btn btn-primary btn-sm" onclick="App.openOfferModal('${lot.lot_id}')">Bid Offer</button>
            </div>
          </div>
        </div>
      `;
    }));

    grid.innerHTML = renderedLots.join("");
  },

  async calculateMatchScore(lot) {
    const config = getStorageItem("agri_config") || CONFIG;
    const weights = config.matchingWeights;
    const buyer = INITIAL_BUYERS[0];

    const buyerTargetPrice = 2580;
    let priceScore = 100;
    if (lot.expected_price > buyerTargetPrice) {
      priceScore = Math.max(0, 100 - (lot.expected_price - buyerTargetPrice) * 0.4);
    }

    const bhuvanRes = await BhuvanAPI.getMapVisualization(lot.coords, buyer.coords);
    const dist = bhuvanRes.distanceKm;

    let distScore = 100;
    if (dist > 20) {
      distScore = Math.max(0, 100 - (dist - 20) * 0.8);
    }

    const targetQty = 100;
    const qtyDiff = Math.abs(lot.quantity - targetQty);
    const qtyScore = Math.max(0, 100 - (qtyDiff / targetQty) * 50);

    let qualScore = 60;
    if (lot.quality_grade.grade === "A") qualScore = 100;
    else if (lot.quality_grade.grade === "B+") qualScore = 85;
    else if (lot.quality_grade.grade === "B") qualScore = 70;

    const repScore = 95;

    const score = Math.round(
      (priceScore * weights.price +
       distScore * weights.distance +
       qtyScore * weights.quantity +
       qualScore * weights.quality +
       repScore * weights.reputation) / 100
    );

    return {
      score,
      bhuvanMap: bhuvanRes
    };
  },

  openOfferModal(lotId) {
    const modal = document.getElementById("offer-modal");
    if (!modal) return;

    const lots = getStorageItem("agri_lots") || [];
    const lot = lots.find(l => l.lot_id === lotId);
    if (!lot) return;

    document.getElementById("modal-lot-id").value = lotId;
    document.getElementById("modal-lot-title").textContent = `${lot.commodity} Lot (${lot.lot_id})`;
    document.getElementById("modal-qty").value = lot.quantity;
    document.getElementById("modal-price").value = lot.expected_price;

    modal.style.display = "block";
  },

  closeOfferModal() {
    const modal = document.getElementById("offer-modal");
    if (modal) modal.style.display = "none";
  },

  renderBuyerDemands() {
    const demands = getStorageItem("agri_demands") || [];
    const tbody = document.getElementById("buyer-demands-body");
    if (!tbody) return;

    if (demands.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="text-center font-muted">No buyer demands currently posted.</td></tr>`;
      return;
    }

    tbody.innerHTML = demands.map(d => `
      <tr>
        <td><span class="mono-code">${d.demand_id}</span></td>
        <td><strong>${d.commodity}</strong></td>
        <td>${d.quantity} Q</td>
        <td>${d.required_quality}</td>
        <td>â‚¹${d.max_price}/Q</td>
        <td>${d.delivery_location}</td>
        <td>${d.required_date}</td>
      </tr>
    `).join("");
  },

  renderBuyerOffers() {
    const offers = getStorageItem("agri_offers") || [];
    const tbody = document.getElementById("buyer-offers-body");
    if (!tbody) return;

    const pendingOffers = offers.filter(o => o.status === "Pending");

    if (pendingOffers.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="text-center font-muted">You have no active pending bids out.</td></tr>`;
      return;
    }

    tbody.innerHTML = pendingOffers.map(o => `
      <tr>
        <td><span class="mono-code">${o.offer_id}</span></td>
        <td><span class="mono-code">${o.lot_id}</span></td>
        <td class="bold-text">â‚¹${o.price}/Q</td>
        <td>${o.quantity} Q</td>
        <td>â‚¹${o.total_amount.toLocaleString()}</td>
        <td>${o.pickup_terms}</td>
        <td><span class="badge status-pending">${o.status}</span></td>
      </tr>
    `).join("");
  },

  renderBuyerTransactions() {
    const txns = getStorageItem("agri_transactions") || [];
    const tbody = document.getElementById("buyer-transactions-body");
    if (!tbody) return;

    if (txns.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="text-center font-muted">No purchases logged.</td></tr>`;
      return;
    }

    tbody.innerHTML = txns.map(txn => `
      <tr>
        <td><span class="mono-code">${txn.transaction_id}</span></td>
        <td><strong>${txn.commodity}</strong></td>
        <td>${txn.quantity} Q</td>
        <td class="bold-text">â‚¹${txn.amount.toLocaleString()}</td>
        <td>${txn.seller_name}</td>
        <td><span class="badge status-${txn.delivery_status.toLowerCase().replace(" ", "-")}">${txn.delivery_status}</span></td>
        <td><span class="badge status-${txn.payment_status.toLowerCase()}">${txn.payment_status}</span></td>
      </tr>
    `).join("");
  },

  // ----------------------------------------------------
  // Logistics Persona Dashboards Renderers
  // ----------------------------------------------------

  renderLogisticsJobs() {
    const txns = getStorageItem("agri_transactions") || [];
    const tbody = document.getElementById("logistics-jobs-body");
    if (!tbody) return;

    const jobs = txns.filter(t => t.delivery_status === "Requested" || t.delivery_status === "Assigned");

    if (jobs.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="text-center font-muted">No logistics jobs pending assignment.</td></tr>`;
      return;
    }

    tbody.innerHTML = jobs.map(job => {
      let actionBtn = "";
      if (job.delivery_status === "Requested") {
        actionBtn = `<button class="btn btn-primary btn-sm" onclick="App.acceptLogisticsJob('${job.transaction_id}')">Accept Job</button>`;
      } else {
        actionBtn = `
          <button class="btn btn-secondary btn-sm" onclick="App.viewJobInTransit('${job.transaction_id}')">Update Status</button>
        `;
      }

      return `
        <tr>
          <td><span class="mono-code">${job.transaction_id}</span></td>
          <td><strong>${job.commodity}</strong> (${job.quantity} Q)</td>
          <td>${job.seller_name}</td>
          <td>${job.buyer_name}</td>
          <td>â‚¹${job.logistics_cost}</td>
          <td><span class="badge status-${job.delivery_status.toLowerCase()}">${job.delivery_status}</span></td>
          <td>${actionBtn}</td>
        </tr>
      `;
    }).join("");
  },

  acceptLogisticsJob(txnId) {
    const txns = getStorageItem("agri_transactions") || [];
    const txn = txns.find(t => t.transaction_id === txnId);
    
    if (txn) {
      txn.delivery_status = "Assigned";
      txn.logistics_provider = "LOG-001";
      txn.logistics_provider_name = "Kisan Transports Co. (Driver: Ramesh, MH-04-1234)";
      txn.delivery_history.push({
        status: "Assigned",
        timestamp: new Date().toISOString(),
        remark: "Kisan Transports accepted the booking. Vehicle assigned."
      });
      
      setStorageItem("agri_transactions", txns);
      NotificationCenter.trigger("Logistics Assigned", `Assigned vehicle MH-04-1234 to Transaction ${txnId}.`, "logistics");
      this.refreshView(this.activeTab);
    }
  },

  viewJobInTransit(txnId) {
    this.switchTab("tracking");
    document.getElementById("tracking-id-input").value = txnId;
    this.trackShipment();
  },

  renderLogisticsTracking() {
    const container = document.getElementById("tracking-result-box");
    if (container && !container.innerHTML.trim()) {
      container.innerHTML = `<div class="empty-state">Enter a transaction tracking ID above to check routing states.</div>`;
    }
  },

  trackShipment() {
    const txnId = document.getElementById("tracking-id-input").value.trim();
    const container = document.getElementById("tracking-result-box");
    if (!container) return;

    if (!txnId) {
      container.innerHTML = `<div class="alert alert-error">Please enter a valid Transaction ID.</div>`;
      return;
    }

    const txns = getStorageItem("agri_transactions") || [];
    const txn = txns.find(t => t.transaction_id === txnId);

    if (!txn) {
      container.innerHTML = `<div class="alert alert-error">Transaction not found. Ensure ID is correct (e.g. TXN-2026-00891).</div>`;
      return;
    }

    const timeline = txn.delivery_history.map(hist => `
      <div class="timeline-item">
        <div class="timeline-marker"></div>
        <div class="timeline-content">
          <div class="timeline-time">${new Date(hist.timestamp).toLocaleTimeString()} â€” ${new Date(hist.timestamp).toLocaleDateString()}</div>
          <div class="timeline-status bold-text">${hist.status}</div>
          <p class="timeline-remark font-xs font-muted">${hist.remark}</p>
        </div>
      </div>
    `).join("");

    let controlButtons = "";
    if (txn.delivery_status === "Assigned") {
      controlButtons = `<button class="btn btn-primary" onclick="App.updateTransitState('${txn.transaction_id}', 'Picked Up')">Confirm Pick Up</button>`;
    } else if (txn.delivery_status === "Picked Up") {
      controlButtons = `<button class="btn btn-primary" onclick="App.updateTransitState('${txn.transaction_id}', 'In Transit')">Dispatch Vehicle (In Transit)</button>`;
    } else if (txn.delivery_status === "In Transit") {
      controlButtons = `
        <div class="flex flex-col gap-2">
          <div class="font-xs text-green">ðŸ“ Live Coordinates: Lat 21.3142, Lng 81.4589 (Simulated GPS Active)</div>
          <button class="btn btn-primary" onclick="App.updateTransitState('${txn.transaction_id}', 'Delivered')">Deliver & Upload POD</button>
        </div>
      `;
    } else {
      controlButtons = `<span class="badge status-delivered">Delivery Finished. Proof of Delivery Verified.</span>`;
    }

    container.innerHTML = `
      <div class="tracking-summary glass-panel">
        <div class="flex justify-between align-center border-bottom padding-bottom margin-bottom">
          <div>
            <h3>Status: <span class="badge status-${txn.delivery_status.toLowerCase()}">${txn.delivery_status}</span></h3>
            <span class="font-xs font-muted">Carrier: ${txn.logistics_provider_name || 'Unassigned'}</span>
          </div>
          <div class="text-right">
            <div>Order: ${txn.commodity} (${txn.quantity} Q)</div>
            <div class="mono-code font-xs">${txn.transaction_id}</div>
          </div>
        </div>

        <div class="tracking-controls margin-bottom">
          ${controlButtons}
        </div>

        <div class="delivery-timeline margin-top">
          <h4>Transit Milestones Log</h4>
          <div class="timeline">
            ${timeline}
          </div>
        </div>
      </div>
    `;
  },

  updateTransitState(txnId, newState) {
    const txns = getStorageItem("agri_transactions") || [];
    const txn = txns.find(t => t.transaction_id === txnId);

    if (txn) {
      txn.delivery_status = newState;
      
      let remark = "";
      if (newState === "Picked Up") remark = "Crop loaded on truck. Moisture checks conform to listing declarations.";
      if (newState === "In Transit") remark = "Dispatched. En-route on NH-30.";
      if (newState === "Delivered") {
        remark = "Arrived at buyer unloading bay. Quality check accepted. POD signed.";
        txn.payment_status = "Paid";
        
        setTimeout(() => {
          NotificationCenter.trigger("Delivery Successful", `Lot delivery finished for ${txn.commodity}.`, "success");
        }, 500);

        setTimeout(() => {
          const payUser = AuthManager.getCurrentUser();
          NotificationCenter.trigger("Payment Disbursed", `Payout of â‚¹${txn.amount.toLocaleString()} credited to ${payUser ? payUser.name : 'Farmer'} via UPI Escrow.`, "payment");
        }, 1800);
      }

      txn.delivery_history.push({
        status: newState,
        timestamp: new Date().toISOString(),
        remark: remark
      });

      setStorageItem("agri_transactions", txns);
      this.trackShipment();
      this.updateNotificationBadge();
    }
  },

  // ----------------------------------------------------
  // Admin Persona Dashboards Renderers
  // ----------------------------------------------------

  renderAdminOverview() {
    const txns = getStorageItem("agri_transactions") || [];
    const disputes = getStorageItem("agri_disputes") || [];
    
    const totalTransactions = txns.length;
    const totalTradedVal = txns.reduce((acc, curr) => acc + curr.amount, 0);
    const activeDisputes = disputes.filter(d => d.status !== "Resolved").length;

    const widgets = document.getElementById("admin-metrics-row");
    if (widgets) {
      widgets.innerHTML = `
        <div class="metric-card glass-panel flex-1">
          <div class="card-label">Total Volume Traded</div>
          <div class="card-value">â‚¹${totalTradedVal.toLocaleString()}</div>
          <div class="card-trend trend-up">â–² Active Escrow</div>
        </div>
        <div class="metric-card glass-panel flex-1">
          <div class="card-label">Total Transactions</div>
          <div class="card-value">${totalTransactions}</div>
          <div class="card-trend trend-up">â–² Active Bids</div>
        </div>
        <div class="metric-card glass-panel flex-1">
          <div class="card-label">Active Disputes</div>
          <div class="card-value ${activeDisputes > 0 ? 'text-danger' : 'text-green'}">${activeDisputes}</div>
          <div class="card-trend">${activeDisputes === 0 ? 'âœ“ Escrow Secure' : 'âš  Action Needed'}</div>
        </div>
      `;
    }

    const stats = {
      totalValueLakhs: (totalTradedVal / 100000).toFixed(1),
      avgMandiPrice: 2420,
      avgRealizedPrice: 2540,
      cropShares: {
        "Wheat": 65,
        "Paddy": 35
      }
    };

    ChartManager.renderAdminAnalytics(
      "admin-volume-chart",
      "admin-realization-chart",
      "admin-demand-chart",
      stats
    );
  },

  renderAdminTransactions() {
    const txns = getStorageItem("agri_transactions") || [];
    const tbody = document.getElementById("admin-transactions-body");
    if (!tbody) return;

    if (txns.length === 0) {
      tbody.innerHTML = `<tr><td colspan="9" class="text-center font-muted">No transactions logged in system.</td></tr>`;
      return;
    }

    tbody.innerHTML = txns.map(txn => `
      <tr>
        <td><span class="mono-code">${txn.transaction_id}</span></td>
        <td>${txn.commodity}</td>
        <td>${txn.quantity} Q</td>
        <td class="bold-text">â‚¹${txn.amount.toLocaleString()}</td>
        <td>${txn.seller_name}</td>
        <td>${txn.buyer_name}</td>
        <td><span class="badge status-${txn.delivery_status.toLowerCase()}">${txn.delivery_status}</span></td>
        <td><span class="badge status-${txn.payment_status.toLowerCase()}">${txn.payment_status}</span></td>
        <td>
          <button class="btn btn-secondary btn-sm" onclick="App.viewTransactionHistory('${txn.transaction_id}')">Audit</button>
        </td>
      </tr>
    `).join("");
  },

  viewTransactionHistory(txnId) {
    this.switchRole("Logistics Provider");
    this.switchTab("tracking");
    document.getElementById("tracking-id-input").value = txnId;
    this.trackShipment();
  },

  renderAdminDisputes() {
    const disputes = getStorageItem("agri_disputes") || [];
    const tbody = document.getElementById("admin-disputes-body");
    if (!tbody) return;

    if (disputes.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="text-center font-muted">All dispute cases resolved. Secure trading verified.</td></tr>`;
      return;
    }

    tbody.innerHTML = disputes.map(d => {
      let actionBtn = "";
      if (d.status !== "Resolved") {
        actionBtn = `
          <button class="btn btn-primary btn-sm" onclick="App.resolveDispute('${d.dispute_id}')">Resolve & Release Payout</button>
        `;
      } else {
        actionBtn = `<span class="badge status-delivered">Resolved</span>`;
      }

      return `
        <tr>
          <td><span class="mono-code">${d.dispute_id}</span></td>
          <td><span class="mono-code">${d.transaction_id}</span></td>
          <td><strong>${d.raised_by}</strong></td>
          <td>${d.reason}</td>
          <td>${d.details}</td>
          <td><span class="badge status-${d.status.toLowerCase().replace(" ", "-")}">${d.status}</span></td>
          <td>${actionBtn}</td>
        </tr>
      `;
    }).join("");
  },

  renderAdminUsers() {
    const tbody = document.getElementById("admin-users-body");
    if (!tbody) return;

    const users = [
      { id: "USR-001", name: "Rajesh Kumar", role: "Farmer", location: "Bhatapara", phone: "9401234567", status: "Verified" },
      { id: "BUY-001", name: "Patanjali Agro Industries", role: "Buyer (Processor)", location: "Raipur", phone: "9876543210", status: "Verified" },
      { id: "BUY-002", name: "ITC Chaupal Fresh Ltd", role: "Buyer (Inst.)", location: "Durg", phone: "9812345678", status: "Verified" },
      { id: "BUY-005", name: "Gaurav Traders", role: "Buyer (Wholesale)", location: "Raipur", phone: "9988776655", status: "Unverified" },
      { id: "LOG-001", name: "Kisan Transports Co.", role: "Logistics Carrier", location: "Bhatapara", phone: "9000000000", status: "Verified" }
    ];

    tbody.innerHTML = users.map(u => `
      <tr>
        <td><span class="mono-code">${u.id}</span></td>
        <td><strong>${u.name}</strong></td>
        <td>${u.role}</td>
        <td>${u.phone}</td>
        <td>${u.location}</td>
        <td><span class="badge status-${u.status.toLowerCase()}">${u.status}</span></td>
        <td>
          ${u.status === 'Unverified' ? `<button class="btn btn-primary btn-sm" onclick="App.verifyUser('${u.id}')">Verify KYC</button>` : 'âœ“ Approved'}
        </td>
      </tr>
    `).join("");
  },

  verifyUser(userId) {
    NotificationCenter.trigger("User KYC Verified", `Approved business registration credentials for user ${userId}.`, "success");
    this.renderAdminUsers();
  },

  renderAdminMarketData() {
    const list = document.getElementById("admin-api-logs");
    if (!list) return;

    const apis = [
      { name: "AGMARKNET Mandi Price Feed", status: AgmarknetAPI.status, lastSync: AgmarknetAPI.lastSync || "Not Synced", records: AgmarknetAPI.status === 'LIVE' ? 10 : 0, type: "dataGov", error: AgmarknetAPI.lastError },
      { name: "data.gov.in Yield Statistics", status: DataGovAPI.status, lastSync: DataGovAPI.lastSync || "Not Synced", records: DataGovAPI.status === 'LIVE' ? 5 : 0, type: "dataGov", error: DataGovAPI.lastError },
      { name: "OpenWeather Service", status: OpenWeatherAPI.status, lastSync: OpenWeatherAPI.lastSync || "Not Synced", records: OpenWeatherAPI.status === 'LIVE' ? 1 : 0, type: "openweather", error: OpenWeatherAPI.lastError },
      { name: "ISRO/Bhuvan Geospatial Engine", status: BhuvanAPI.status, lastSync: BhuvanAPI.lastSync || "Not Tested", records: BhuvanAPI.status === 'LIVE' ? 1 : 0, type: "WMS 1.1.1", error: BhuvanAPI.lastError },
      { name: "WDRA Warehouse Registry", status: "SIMULATED MVP", lastSync: "System Default", records: 3, type: "warehouse", error: null }
    ];

    // Map status string â†’ CSS badge class
    function statusClass(s) {
      if (!s) return 'status-neutral';
      switch (s.toUpperCase()) {
        case 'LIVE':         return 'status-live';
        case 'CONFIGURED':   return 'status-configured';
        case 'UNCONFIGURED': return 'status-pending';
        case 'API ERROR':    return 'status-api-error';
        case 'UNAVAILABLE':  return 'status-unavailable';
        case 'SIMULATED MVP':return 'status-demo';
        default:             return 'status-neutral';
      }
    }

    list.innerHTML = apis.map(api => `
      <div class="list-item flex justify-between align-center border-bottom padding-bottom">
        <div class="item-main">
          <div class="item-title bold-text">${api.name}</div>
          <div class="item-subtitle font-xs font-muted">Records Synced: ${api.records} | Protocol: ${api.type}</div>
          ${api.error ? `<div class="font-xs" style="color:var(--red-accent);margin-top:3px;">âš  ${api.error}</div>` : ''}
        </div>
        <div class="flex align-center gap-2">
          <span class="badge ${statusClass(api.status)}">${api.status}</span>
          <span class="font-xs font-muted">${api.lastSync}</span>
        </div>
      </div>
    `).join("");
  },

  updateEnvUI() {
    const config = getStorageItem("agri_config") || CONFIG;
    const env = config.env || {};

    const elSupabaseUrl = document.getElementById("env-supabase-url");
    if (elSupabaseUrl) elSupabaseUrl.value = localStorage.getItem("agri_env_supabase_url") || window.ENV?.SUPABASE_URL || "";

    const elSupabaseKey = document.getElementById("env-supabase-key");
    if (elSupabaseKey) elSupabaseKey.value = localStorage.getItem("agri_env_supabase_key") || window.ENV?.SUPABASE_ANON_KEY || "";

    const elDataGov = document.getElementById("env-datagov-key");
    if (elDataGov) elDataGov.value = env.DATA_GOV_API_KEY || "";

    const elYieldId = document.getElementById("env-datagov-yield-id");
    if (elYieldId) elYieldId.value = env.DATA_GOV_YIELD_RESOURCE_ID || "";

    const elWeather = document.getElementById("env-openweather-key");
    if (elWeather) elWeather.value = env.OPENWEATHER_API_KEY || "";

    const elBhuvanToken = document.getElementById("env-bhuvan-token");
    if (elBhuvanToken) elBhuvanToken.value = env.BHUVAN_API_TOKEN || "";

    const elBhuvanLayer = document.getElementById("env-bhuvan-layer");
    if (elBhuvanLayer) elBhuvanLayer.value = env.BHUVAN_LAYER_ID || "";
  },

  saveEnvCredentials() {
    const supabaseUrl = document.getElementById("env-supabase-url")?.value.trim() || "";
    const supabaseKey = document.getElementById("env-supabase-key")?.value.trim() || "";

    if (supabaseUrl) localStorage.setItem("agri_env_supabase_url", supabaseUrl);
    if (supabaseKey) localStorage.setItem("agri_env_supabase_key", supabaseKey);
    if (typeof CodingJemDB !== "undefined") {
      CodingJemDB.saveCredentials(supabaseUrl, supabaseKey);
    }

    const config = getStorageItem("agri_config") || CONFIG;
    config.env = {
      DATA_GOV_API_KEY: document.getElementById("env-datagov-key")?.value.trim() || "",
      DATA_GOV_YIELD_RESOURCE_ID: document.getElementById("env-datagov-yield-id")?.value.trim() || "",
      OPENWEATHER_API_KEY: document.getElementById("env-openweather-key")?.value.trim() || "",
      BHUVAN_API_TOKEN: document.getElementById("env-bhuvan-token")?.value.trim() || "",
      BHUVAN_LAYER_ID: document.getElementById("env-bhuvan-layer")?.value.trim() || ""
    };

    setStorageItem("agri_config", config);
    NotificationCenter.trigger("Credentials Saved", "Supabase & Government API credentials updated successfully.", "success");
    this.updateGovApiStatusPanel();
    this.refreshAllDashboards();
  },

  updateWeightsUI() {
    const config = getStorageItem("agri_config") || CONFIG;
    const weights = config.matchingWeights;

    const wPrice = document.getElementById("w-price");
    if (wPrice) wPrice.value = weights.price;
    const wDist = document.getElementById("w-distance");
    if (wDist) wDist.value = weights.distance;
    const wQty = document.getElementById("w-quantity");
    if (wQty) wQty.value = weights.quantity;
    const wQual = document.getElementById("w-quality");
    if (wQual) wQual.value = weights.quality;
    const wRep = document.getElementById("w-reputation");
    if (wRep) wRep.value = weights.reputation;

    this.checkWeightsSum();
  },

  checkWeightsSum() {
    const wPrice = parseInt(document.getElementById("w-price")?.value || 30);
    const wDist = parseInt(document.getElementById("w-distance")?.value || 20);
    const wQty = parseInt(document.getElementById("w-quantity")?.value || 15);
    const wQual = parseInt(document.getElementById("w-quality")?.value || 20);
    const wRep = parseInt(document.getElementById("w-reputation")?.value || 15);

    const sum = wPrice + wDist + wQty + wQual + wRep;
    const warningEl = document.getElementById("weights-sum-warning");
    if (warningEl) {
      warningEl.textContent = `Weights Total: ${sum}% (Must equal 100%)`;
      if (sum === 100) {
        warningEl.className = "text-green font-xs font-bold";
      } else {
        warningEl.className = "text-danger font-xs font-bold";
      }
    }
  },

  saveMatchingWeights() {
    const wPrice = parseInt(document.getElementById("w-price").value);
    const wDist = parseInt(document.getElementById("w-distance").value);
    const wQty = parseInt(document.getElementById("w-quantity").value);
    const wQual = parseInt(document.getElementById("w-quality").value);
    const wRep = parseInt(document.getElementById("w-reputation").value);

    const sum = wPrice + wDist + wQty + wQual + wRep;
    if (sum !== 100) {
      alert("Error: Total weight allocation must sum exactly to 100%.");
      return;
    }

    const config = getStorageItem("agri_config") || CONFIG;
    config.matchingWeights = {
      price: wPrice,
      distance: wDist,
      quantity: wQty,
      quality: wQual,
      reputation: wRep
    };

    setStorageItem("agri_config", config);
    NotificationCenter.trigger("Matching Engine Configured", "Buyer-seller matching algorithm weights updated in system database.", "success");
  },

  // ----------------------------------------------------
  // Interactive Simulation Actions
  // ----------------------------------------------------

  submitLotForm() {
    const comm = document.getElementById("lot-commodity").value;
    const varSelect = document.getElementById("lot-variety").value;
    const qty = parseFloat(document.getElementById("lot-qty").value);
    const price = parseFloat(document.getElementById("lot-price").value);
    const harvestDate = document.getElementById("lot-harvest-date").value;
    
    const moist = parseFloat(document.getElementById("lot-moisture").value || 11.5);
    const fm = parseFloat(document.getElementById("lot-foreign").value || 0.4);
    const dmg = parseFloat(document.getElementById("lot-damaged").value || 0.8);

    if (!qty || !price || !harvestDate) {
      alert("Please complete all requested parameters.");
      return;
    }

    const grading = QualityAPI.evaluateQuality(comm, { moisture: moist, foreignMatter: fm, damagedGrains: dmg });

    const currentUser = AuthManager.getCurrentUser();
    const ownerName   = currentUser ? currentUser.name    : 'Farmer';
    const ownerLoc    = currentUser ? `${currentUser.district}, ${currentUser.state}` : 'India';
    const ownerCoords = currentUser ? { lat: currentUser.lat, lng: currentUser.lng } : { lat: 22.5, lng: 78.5 };

    const lots = getStorageItem("agri_lots") || [];
    const newLot = {
      lot_id: `LOT-${comm.substring(0, 3).toUpperCase()}-2026-00${Math.floor(1000 + Math.random() * 9000)}`,
      owner_id: currentUser ? currentUser.mobile : 'USR-001',
      owner_name: ownerName,
      commodity: comm,
      variety: varSelect,
      quantity: qty,
      expected_price: price,
      location: ownerLoc,
      coords: ownerCoords,
      harvest_date: harvestDate,
      availability_date: harvestDate,
      status: "Listed",
      quality_grade: {
        moisture: moist,
        foreignMatter: fm,
        damagedGrains: dmg,
        grade: grading.grade,
        verifier: "Farmer Self-Declaration (Standard verified)",
        verification_date: new Date().toISOString().split('T')[0]
      },
      images: ["https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600&auto=format&fit=crop&q=60"],
      report_file: "",
      created_at: new Date().toISOString()
    };

    lots.unshift(newLot);
    setStorageItem("agri_lots", lots);

    this.triggerSimulatedBuyerBids(newLot);

    NotificationCenter.trigger(
      "Lot Created Successfully",
      `Crop lot ${newLot.lot_id} is now listed. AGMARK rating: Grade ${grading.grade}.`,
      "success"
    );

    this.renderMyLots();
    
    document.getElementById("lot-qty").value = "";
    document.getElementById("lot-price").value = "";
  },

  triggerSimulatedBuyerBids(lot) {
    const offers = getStorageItem("agri_offers") || [];
    
    const bids = [
      {
        offer_id: `OFF-00${Math.floor(100 + Math.random() * 900)}`,
        lot_id: lot.lot_id,
        buyer_id: "BUY-001",
        buyer_name: "Patanjali Agro Industries Ltd",
        quantity: lot.quantity,
        price: Math.round(lot.expected_price * 1.01),
        total_amount: Math.round(lot.quantity * lot.expected_price * 1.01),
        pickup_terms: "Buyer Pickup from Farm Gate",
        payment_terms: "Direct UPI payment within 24 hours",
        valid_until: new Date(Date.now() + 86400000).toISOString(),
        status: "Pending"
      },
      {
        offer_id: `OFF-00${Math.floor(100 + Math.random() * 900)}`,
        lot_id: lot.lot_id,
        buyer_id: "BUY-002",
        buyer_name: "ITC Chaupal Fresh Ltd",
        quantity: lot.quantity,
        price: Math.round(lot.expected_price * 0.98),
        total_amount: Math.round(lot.quantity * lot.expected_price * 0.98),
        pickup_terms: "Seller Delivery to Durg Center",
        payment_terms: "Direct Transfer within 3 working days",
        valid_until: new Date(Date.now() + 172800000).toISOString(),
        status: "Pending"
      }
    ];

    setTimeout(() => {
      offers.unshift(...bids);
      setStorageItem("agri_offers", offers);
      
      NotificationCenter.trigger(
        "Bids Received!",
        `You received 2 new buyer offers on crop lot ${lot.lot_id}. Check 'Buyer Offers'.`,
        "offer"
      );
      
      this.updateNotificationBadge();
    }, 3500);
  },

  deleteLot(lotId) {
    if (confirm("Are you sure you want to withdraw this crop lot listing?")) {
      let lots = getStorageItem("agri_lots") || [];
      lots = lots.filter(l => l.lot_id !== lotId);
      setStorageItem("agri_lots", lots);
      this.renderMyLots();
    }
  },

  acceptOffer(offerId) {
    const offers = getStorageItem("agri_offers") || [];
    const offer = offers.find(o => o.offer_id === offerId);
    
    if (offer) {
      offer.status = "Accepted";
      
      const lots = getStorageItem("agri_lots") || [];
      const lot = lots.find(l => l.lot_id === offer.lot_id);
      if (lot) lot.status = "Offer Accepted";

      offers.forEach(o => {
        if (o.lot_id === offer.lot_id && o.offer_id !== offerId) {
          o.status = "Rejected";
        }
      });

      const txns = getStorageItem("agri_transactions") || [];
      const newTxn = {
        transaction_id: `TXN-2026-00${Math.floor(100 + Math.random() * 900)}`,
        lot_id: offer.lot_id,
        buyer_id: offer.buyer_id,
        buyer_name: offer.buyer_name,
        seller_id: "USR-001",
        seller_name: "Rajesh Kumar",
        commodity: lot.commodity,
        quantity: offer.quantity,
        price: offer.price,
        amount: offer.total_amount,
        payment_status: "Pending",
        delivery_status: "Requested",
        logistics_provider: "",
        logistics_provider_name: "",
        logistics_cost: Math.round(offer.quantity * 30),
        storage_cost: 0,
        dispute_id: "",
        delivery_history: [
          { status: "Requested", timestamp: new Date().toISOString(), remark: "Escrow initialized. Booking transport..." }
        ],
        created_at: new Date().toISOString()
      };

      txns.unshift(newTxn);
      
      setStorageItem("agri_offers", offers);
      setStorageItem("agri_lots", lots);
      setStorageItem("agri_transactions", txns);

      NotificationCenter.trigger(
        "Offer Accepted",
        `Contract initiated with ${offer.buyer_name}. Awaiting logistics assignment.`,
        "success"
      );

      this.switchTab("logistics");
    }
  },

  rejectOffer(offerId) {
    const offers = getStorageItem("agri_offers") || [];
    const offer = offers.find(o => o.offer_id === offerId);
    if (offer) {
      offer.status = "Rejected";
      setStorageItem("agri_offers", offers);
      this.renderOffers();
    }
  },

  submitBuyerOffer() {
    const lotId = document.getElementById("modal-lot-id").value;
    const qty = parseFloat(document.getElementById("modal-qty").value);
    const price = parseFloat(document.getElementById("modal-price").value);
    const pickup = document.getElementById("modal-pickup").value;

    if (!price || !qty) {
      alert("Invalid inputs.");
      return;
    }

    const offers = getStorageItem("agri_offers") || [];
    const lots = getStorageItem("agri_lots") || [];
    const lot = lots.find(l => l.lot_id === lotId);

    const newOffer = {
      offer_id: `OFF-00${Math.floor(100 + Math.random() * 900)}`,
      lot_id: lotId,
      buyer_id: "BUY-002",
      buyer_name: "ITC Chaupal Fresh Ltd (Buyer Agent)",
      quantity: qty,
      price: price,
      total_amount: price * qty,
      pickup_terms: pickup,
      payment_terms: "Direct Escrow Release on unloading verification",
      valid_until: new Date(Date.now() + 86400000).toISOString(),
      status: "Pending"
    };

    offers.unshift(newOffer);
    setStorageItem("agri_offers", offers);

    this.closeOfferModal();
    const farmerUser = AuthManager.getCurrentUser();
    const farmerName = farmerUser ? farmerUser.name : 'Farmer';
    NotificationCenter.trigger("Bid Submitted", `Offer of â‚¹${price}/Q submitted to farmer ${farmerName}.`, "info");

    this.renderBuyerOffers();
  },

  submitBuyerDemand() {
    const comm = document.getElementById("demand-commodity").value;
    const qty = parseFloat(document.getElementById("demand-qty").value);
    const maxPrice = parseFloat(document.getElementById("demand-price").value);
    const loc = document.getElementById("demand-loc").value;
    const qual = document.getElementById("demand-qual").value;

    if (!qty || !maxPrice || !loc) {
      alert("Please fill all mandatory requirements.");
      return;
    }

    const demands = getStorageItem("agri_demands") || [];
    const newDemand = {
      demand_id: `DEM-0${Math.floor(100 + Math.random() * 900)}`,
      buyer_id: "BUY-002",
      buyer_name: "ITC Chaupal Fresh Ltd",
      commodity: comm,
      quantity: qty,
      required_quality: qual,
      max_price: maxPrice,
      delivery_location: loc,
      coords: { lat: 21.1904, lng: 81.2849 },
      required_date: new Date(Date.now() + 10 * 86400000).toISOString().split('T')[0],
      created_at: new Date().toISOString().split('T')[0]
    };

    demands.unshift(newDemand);
    setStorageItem("agri_demands", demands);

    NotificationCenter.trigger("Demand Published", "FPOs in proximity will be notified of matching crop supply.", "success");
    
    document.getElementById("demand-qty").value = "";
    document.getElementById("demand-price").value = "";
    document.getElementById("demand-loc").value = "";
    
    this.renderBuyerDemands();
  },

  raiseDisputePrompt(txnId) {
    const reason = prompt("Enter reason for grievance (e.g. Moisture mismatch, Weight difference):");
    if (!reason) return;
    
    const details = prompt("Enter additional dispute descriptions:");
    if (!details) return;

    const disputes = getStorageItem("agri_disputes") || [];
    const disputeUser = AuthManager.getCurrentUser();
    const newDispute = {
      dispute_id: `DSP-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      transaction_id: txnId,
      raised_by: this.activeRole === "Farmer" ? `Farmer (${disputeUser ? disputeUser.name : 'Farmer'})` : "Buyer (ITC)",
      reason,
      details,
      evidence_url: "",
      status: "Under Review",
      resolution_detail: ""
    };

    disputes.unshift(newDispute);
    setStorageItem("agri_disputes", disputes);

    const txns = getStorageItem("agri_transactions") || [];
    const txn = txns.find(t => t.transaction_id === txnId);
    if (txn) {
      txn.payment_status = "Disputed";
      setStorageItem("agri_transactions", txns);
    }

    NotificationCenter.trigger("Dispute Raised Successfully", `Escrow payment frozen for transaction ${txnId}. Admin will review.`, "warning");
    this.refreshView(this.activeTab);
  },

  resolveDispute(disputeId) {
    const disputes = getStorageItem("agri_disputes") || [];
    const d = disputes.find(dis => dis.dispute_id === disputeId);

    if (d) {
      d.status = "Resolved";
      d.resolution_detail = "Dispute settled after weight slip inspection. Payout distributed.";

      const txns = getStorageItem("agri_transactions") || [];
      const txn = txns.find(t => t.transaction_id === d.transaction_id);
      if (txn) {
        txn.payment_status = "Paid";
      }

      setStorageItem("agri_disputes", disputes);
      setStorageItem("agri_transactions", txns);

      NotificationCenter.trigger("Grievance Resolved", `Dispute ${disputeId} closed by admin mediator. Payment released.`, "success");
      this.refreshView(this.activeTab);
    }
  },

  updateNotificationBadge() {
    const notifications = getStorageItem("agri_notifications") || [];
    const badge = document.getElementById("notification-badge-el");
    
    if (badge) {
      badge.textContent = notifications.length;
      if (notifications.length === 0) {
        badge.style.display = "none";
      } else {
        badge.style.display = "inline-block";
      }
    }
  },

  updateGovApiStatusPanel() {
    const elements = {
      supabase: document.getElementById("api-status-supabase"),
      agmarknet: document.getElementById("api-status-agmarknet"),
      datagov: document.getElementById("api-status-datagov"),
      openweather: document.getElementById("api-status-openweather"),
      bhuvan: document.getElementById("api-status-bhuvan"),
      warehouse: document.getElementById("api-status-warehouse")
    };

    if (elements.supabase) {
      if (typeof CodingJemDB !== "undefined" && CodingJemDB.isConfigured()) {
        elements.supabase.className = "api-indicator status-live";
        elements.supabase.textContent = "CONNECTED";
      } else {
        elements.supabase.className = "api-indicator status-demo";
        elements.supabase.textContent = "DEMO / LOCAL";
      }
    }

    if (elements.agmarknet) {
      elements.agmarknet.className = `api-indicator status-${AgmarknetAPI.status.toLowerCase()}`;
      elements.agmarknet.textContent = AgmarknetAPI.status;
    }
    if (elements.datagov) {
      elements.datagov.className = `api-indicator status-${DataGovAPI.status.toLowerCase()}`;
      elements.datagov.textContent = DataGovAPI.status;
    }
    if (elements.openweather) {
      elements.openweather.className = `api-indicator status-${OpenWeatherAPI.status.toLowerCase()}`;
      elements.openweather.textContent = OpenWeatherAPI.status;
    }
    if (elements.bhuvan) {
      // Map multi-word status strings to valid CSS class names
      const bhuvanStatusClass = (() => {
        switch (BhuvanAPI.status) {
          case 'LIVE':         return 'status-live';
          case 'CONFIGURED':   return 'status-configured';
          case 'UNCONFIGURED': return 'status-pending';
          case 'API ERROR':    return 'status-api-error';
          case 'UNAVAILABLE':  return 'status-unavailable';
          default:             return 'status-neutral';
        }
      })();
      elements.bhuvan.className = `api-indicator ${bhuvanStatusClass}`;
      elements.bhuvan.textContent = BhuvanAPI.status;
    }
    if (elements.warehouse) {
      elements.warehouse.className = `api-indicator status-demo`;
      elements.warehouse.textContent = "SIMULATED MVP";
    }
  },

  toggleConfigApi(apiKey) {
    const config = getStorageItem("agri_config") || CONFIG;
    config.api[apiKey] = !config.api[apiKey];
    setStorageItem("agri_config", config);

    NotificationCenter.trigger("API Adapter Shifted", `Integration channel toggled. Refetching adapters...`, "info");
    this.refreshAllDashboards();
  },

  logout() {
    AuthManager.logout();
  }
};

