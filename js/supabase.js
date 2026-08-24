// ============================================================
// CodingJem Supabase Backend Database Service
// Handles PostgreSQL connectivity, profile updates with change limits, RLS lookups
// ============================================================

const CodingJemDB = {
  client: null,
  tableName: "users",
  status: "uninitialized", // "connected" | "not_configured" | "error" | "table_missing"
  lastError: null,

  // Check if real Supabase credentials are configured
  isConfigured() {
    const url = window.ENV?.SUPABASE_URL || localStorage.getItem("agri_env_supabase_url");
    const key = window.ENV?.SUPABASE_ANON_KEY || localStorage.getItem("agri_env_supabase_key");
    if (!url || !key) return false;
    if (url.includes("xyzcompany") || key.includes("...")) return false;
    return url.startsWith("https://") && key.length > 20;
  },

  // Initialize Supabase Client
  init() {
    const url = window.ENV?.SUPABASE_URL || localStorage.getItem("agri_env_supabase_url");
    const key = window.ENV?.SUPABASE_ANON_KEY || localStorage.getItem("agri_env_supabase_key");

    if (!window.supabase || typeof window.supabase.createClient !== "function") {
      console.warn("[CodingJemDB] Supabase JS SDK not loaded yet. Waiting or checking CDN.");
      this.status = "error";
      this.lastError = "Supabase SDK script not found.";
      return null;
    }

    if (!this.isConfigured()) {
      console.info("[CodingJemDB] Supabase credentials not set or using placeholder. Running in local/demo mode.");
      this.status = "not_configured";
      this.client = null;
      return null;
    }

    try {
      this.client = window.supabase.createClient(url, key, {
        auth: { persistSession: true, autoRefreshToken: true }
      });
      this.status = "initialized";
      return this.client;
    } catch (err) {
      console.error("[CodingJemDB] Error initializing Supabase client:", err);
      this.status = "error";
      this.lastError = err.message;
      return null;
    }
  },

  // Save new credentials and re-initialize
  saveCredentials(url, key) {
    if (url) localStorage.setItem("agri_env_supabase_url", url.trim());
    if (key) localStorage.setItem("agri_env_supabase_key", key.trim());
    if (window.ENV) {
      if (url) window.ENV.SUPABASE_URL = url.trim();
      if (key) window.ENV.SUPABASE_ANON_KEY = key.trim();
    }
    return this.init();
  },

  // Ping Supabase database and check table availability
  async testConnection() {
    if (!this.isConfigured()) {
      this.status = "not_configured";
      return {
        success: false,
        status: "not_configured",
        message: "Supabase Project URL and Anon Key are not yet configured."
      };
    }

    if (!this.client) {
      this.init();
    }

    if (!this.client) {
      this.status = "error";
      return {
        success: false,
        status: "error",
        message: "Failed to initialize Supabase client."
      };
    }

    try {
      const { data, error } = await this.client
        .from(this.tableName)
        .select("id")
        .limit(1);

      if (error) {
        if (error.code === "42P01" || error.message?.includes("does not exist") || error.message?.includes("relation")) {
          this.status = "table_missing";
          this.lastError = "Table 'users' does not exist yet. Please run supabase_schema.sql in Supabase SQL Editor.";
          return {
            success: false,
            status: "table_missing",
            message: this.lastError
          };
        }
        this.status = "error";
        this.lastError = error.message;
        return {
          success: false,
          status: "error",
          message: error.message
        };
      }

      this.status = "connected";
      this.lastError = null;
      return {
        success: true,
        status: "connected",
        message: "Successfully connected to Supabase database!"
      };
    } catch (err) {
      this.status = "error";
      this.lastError = err.message;
      return {
        success: false,
        status: "error",
        message: err.message
      };
    }
  },

  // Register a new user in Supabase database with email & password hash
  async registerUser(formData) {
    const userPayload = {
      name: formData.name.trim(),
      email: formData.email ? formData.email.trim().toLowerCase() : null,
      password_hash: formData.password_hash || null,
      mobile: formData.mobile.trim(),
      role: formData.role || "Farmer",
      state: formData.state,
      district: formData.district.trim(),
      commodity: formData.commodity || "Wheat",
      avatar_url: formData.avatar_url || (formData.role === "Farmer" ? "ðŸ‘¨â€ðŸŒ¾" : (formData.role === "Buyer" ? "ðŸ¢" : (formData.role === "FPO" ? "ðŸ¤" : (formData.role === "Logistics Provider" ? "ðŸš›" : "âš™ï¸")))),
      role_change_count: 0,
      name_change_count: 0,
      lat: formData.lat || null,
      lng: formData.lng || null
    };

    // If Supabase is not configured, perform offline local registration
    if (!this.isConfigured()) {
      console.info("[CodingJemDB] Supabase not configured â€” registering in local browser storage.");
      const localUser = {
        ...userPayload,
        id: "local-" + Date.now(),
        created_at: new Date().toISOString(),
        isLocalFallback: true
      };
      return {
        success: true,
        user: localUser,
        isDemo: true,
        message: "Registered in local storage (Supabase not configured)."
      };
    }

    if (!this.client) this.init();

    if (!this.client) {
      throw new Error("Supabase client is not available.");
    }

    try {
      // 1. Check if email or mobile is already registered in Supabase
      if (userPayload.email) {
        const { data: existingEmail } = await this.client
          .from(this.tableName)
          .select("id, email, name")
          .eq("email", userPayload.email)
          .maybeSingle();

        if (existingEmail) {
          return {
            success: false,
            error: `Email address (${userPayload.email}) is already registered. Please switch to the Login tab.`,
            code: "DUPLICATE_EMAIL"
          };
        }
      }

      const { data: existingMobile } = await this.client
        .from(this.tableName)
        .select("id, mobile, name")
        .eq("mobile", userPayload.mobile)
        .maybeSingle();

      if (existingMobile) {
        return {
          success: false,
          error: `Mobile number (${userPayload.mobile}) is already registered for ${existingMobile.name || 'a user'}. Please switch to the Login tab.`,
          code: "DUPLICATE_MOBILE"
        };
      }

      // 2. Insert user record into Supabase PostgreSQL table
      const { data, error } = await this.client
        .from(this.tableName)
        .insert([userPayload])
        .select()
        .single();

      if (error) {
        console.error("[CodingJemDB] Registration database error:", error);
        
        if (error.code === "42P01" || error.message?.includes("does not exist")) {
          return {
            success: false,
            error: "Database table 'users' was not found. Please run supabase_schema.sql in your Supabase SQL editor.",
            code: "TABLE_NOT_FOUND"
          };
        }

        return {
          success: false,
          error: error.message || "Failed to save registration to Supabase.",
          code: error.code || "DB_ERROR"
        };
      }

      this.status = "connected";
      return {
        success: true,
        user: data,
        message: "Registration successfully saved to Supabase!"
      };
    } catch (err) {
      console.error("[CodingJemDB] Network/exception during registerUser:", err);
      return {
        success: false,
        error: err.message || "Network error connecting to Supabase database.",
        code: "NETWORK_ERROR"
      };
    }
  },

  // Lookup user by Email or Mobile from Supabase database
  async getUserByIdentifier(identifier) {
    const clean = identifier.trim();
    const isEmail = clean.includes("@");

    if (!this.isConfigured()) {
      return {
        success: false,
        isDemo: true,
        message: "Supabase not configured."
      };
    }

    if (!this.client) this.init();
    if (!this.client) {
      return { success: false, error: "Supabase client not initialized." };
    }

    try {
      let query = this.client.from(this.tableName).select("*");
      if (isEmail) {
        query = query.eq("email", clean.toLowerCase());
      } else {
        query = query.eq("mobile", clean);
      }

      const { data, error } = await query.maybeSingle();

      if (error) {
        console.error("[CodingJemDB] Error looking up user:", error);
        return { success: false, error: error.message };
      }

      if (!data) {
        return {
          success: false,
          error: `No account found with ${isEmail ? 'Email' : 'Mobile'} '${clean}'. Please register first.`
        };
      }

      this.status = "connected";
      return {
        success: true,
        user: data
      };
    } catch (err) {
      console.error("[CodingJemDB] Exception in getUserByIdentifier:", err);
      return {
        success: false,
        error: err.message || "Failed to reach Supabase database."
      };
    }
  },

  // Update existing user profile in Supabase database
  async updateUserProfile(mobile, updates) {
    if (!this.isConfigured()) {
      return { success: true, isDemo: true };
    }

    if (!this.client) this.init();
    if (!this.client) {
      return { success: false, error: "Supabase client not initialized." };
    }

    try {
      const { data, error } = await this.client
        .from(this.tableName)
        .update(updates)
        .eq("mobile", mobile.trim())
        .select()
        .single();

      if (error) {
        console.error("[CodingJemDB] Error updating user profile:", error);
        return { success: false, error: error.message };
      }

      return { success: true, user: data };
    } catch (err) {
      console.error("[CodingJemDB] Exception in updateUserProfile:", err);
      return { success: false, error: err.message || "Failed to update profile in database." };
    }
  }
};

// Auto-initialize when DOM/scripts are loaded
if (typeof window !== "undefined") {
  window.CodingJemDB = CodingJemDB;
  window.addEventListener("DOMContentLoaded", () => {
    CodingJemDB.init();
  });
}

