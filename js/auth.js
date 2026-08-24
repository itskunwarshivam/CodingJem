// ============================================================
// AuthManager â€” Registration, Supabase DB Sync, Email/Password Auth, Profile Updates, Guard, Logout
// Maintains user session in localStorage under key "agri_user"
// and synchronizes with Supabase Cloud PostgreSQL database.
// ============================================================

const AuthManager = {
  STORAGE_KEY: "agri_user",

  // Hash password using Web Crypto API SHA-256
  async hashPassword(password) {
    if (!password) return null;
    try {
      const msgBuffer = new TextEncoder().encode(password);
      const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    } catch (e) {
      console.warn("[AuthManager] crypto.subtle not available, using fallback hash", e);
      let hash = 0;
      for (let i = 0; i < password.length; i++) {
        hash = ((hash << 5) - hash) + password.charCodeAt(i);
        hash |= 0;
      }
      return "h-" + Math.abs(hash);
    }
  },

  // Return the current logged-in user object, or null
  getCurrentUser() {
    const raw = localStorage.getItem(this.STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  // Redirect to auth page if no user is logged in
  guard() {
    if (!this.getCurrentUser()) {
      window.location.href = "/auth.html";
    }
  },

  // Save a new user profile to Supabase database & localStorage
  async register(formData) {
    const coords = (typeof GeoData !== "undefined" && GeoData.getStateCoords)
      ? GeoData.getStateCoords(formData.state)
      : { lat: 20.5937, lng: 78.9629 };

    const passwordHash = formData.password ? await this.hashPassword(formData.password) : null;

    const userPayload = {
      name: formData.name.trim(),
      email: formData.email ? formData.email.trim().toLowerCase() : null,
      password_hash: passwordHash,
      mobile: formData.mobile.trim(),
      role: formData.role || "Farmer",
      state: formData.state,
      district: formData.district.trim(),
      commodity: formData.commodity || "Wheat",
      avatar_url: formData.avatar_url || (formData.role === "Farmer" ? "ðŸ‘¨â€ðŸŒ¾" : (formData.role === "Buyer" ? "ðŸ¢" : (formData.role === "FPO" ? "ðŸ¤" : (formData.role === "Logistics Provider" ? "ðŸš›" : "âš™ï¸")))),
      role_change_count: 0,
      name_change_count: 0,
      lat: coords.lat,
      lng: coords.lng
    };

    try {
      // Attempt registration in Supabase database
      let dbResult = null;
      if (typeof CodingJemDB !== "undefined" && CodingJemDB && typeof CodingJemDB.registerUser === "function") {
        dbResult = await CodingJemDB.registerUser(userPayload);
        if (!dbResult.success) {
          return {
            success: false,
            error: dbResult.error || "Failed to complete registration."
          };
        }
      }

      // Prepare local storage user object
      const storedUser = dbResult?.user || {
        ...userPayload,
        id: "usr-" + Date.now(),
        created_at: new Date().toISOString()
      };

      // Store in session and local storage
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(storedUser));

      return {
        success: true,
        user: storedUser,
        isDemo: dbResult?.isDemo || false
      };
    } catch (err) {
      console.error("[AuthManager] Registration exception:", err);
      return {
        success: false,
        error: err.message || "An unexpected error occurred during registration."
      };
    }
  },

  // Look up user in Supabase database by Email or Mobile, verify password, and log them in
  async login(identifier, password) {
    const cleanId = (identifier || "").trim();
    const isEmail = cleanId.includes("@");

    if (!cleanId) {
      return { success: false, error: "Please enter your Email address or Mobile number." };
    }

    try {
      const passwordHash = password ? await this.hashPassword(password) : null;

      // 1. If Supabase is available, query PostgreSQL database
      if (typeof CodingJemDB !== "undefined" && CodingJemDB && typeof CodingJemDB.isConfigured === "function" && CodingJemDB.isConfigured()) {
        const dbResult = await CodingJemDB.getUserByIdentifier(cleanId);
        if (dbResult.success && dbResult.user) {
          const user = dbResult.user;
          // If password was set on record, verify it
          if (user.password_hash && passwordHash) {
            if (user.password_hash !== passwordHash) {
              return {
                success: false,
                error: "Invalid password. Please check your credentials and try again."
              };
            }
          }
          localStorage.setItem(this.STORAGE_KEY, JSON.stringify(user));
          return {
            success: true,
            user: user
          };
        } else if (dbResult.error) {
          return {
            success: false,
            error: dbResult.error
          };
        }
      }

      // 2. Fallback to localStorage session
      const localUser = this.getCurrentUser();
      if (localUser && ((isEmail && localUser.email === cleanId.toLowerCase()) || (!isEmail && localUser.mobile === cleanId))) {
        if (localUser.password_hash && passwordHash && localUser.password_hash !== passwordHash) {
          return { success: false, error: "Invalid password." };
        }
        return {
          success: true,
          user: localUser
        };
      }

      // 3. Fallback demo users if working offline (demo password: demo123)
      const demoHash = "a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3";
      const demoUsers = [
        { name: "Rajesh Kumar", email: "rajesh@CodingJem.in", password_hash: demoHash, mobile: "9876543210", role: "Farmer", state: "Chhattisgarh", district: "Raipur", commodity: "Paddy", avatar_url: "ðŸ‘¨â€ðŸŒ¾", role_change_count: 0, name_change_count: 0, lat: 21.2514, lng: 81.6296 },
        { name: "Kisan Agro FPO", email: "fpo@CodingJem.in", password_hash: demoHash, mobile: "9876543211", role: "FPO", state: "Madhya Pradesh", district: "Indore", commodity: "Soybean", avatar_url: "ðŸ¤", role_change_count: 0, name_change_count: 0, lat: 22.7196, lng: 75.8577 },
        { name: "Bharat Grain Traders", email: "buyer@CodingJem.in", password_hash: demoHash, mobile: "9876543212", role: "Buyer", state: "Maharashtra", district: "Nagpur", commodity: "Wheat", avatar_url: "ðŸ¢", role_change_count: 0, name_change_count: 0, lat: 21.1458, lng: 79.0882 }
      ];

      const matchedDemo = demoUsers.find(u => 
        (isEmail && u.email.toLowerCase() === cleanId.toLowerCase()) || (!isEmail && u.mobile === cleanId)
      );

      if (matchedDemo) {
        if (passwordHash && matchedDemo.password_hash !== passwordHash && password !== "demo123") {
          return { success: false, error: "Invalid password for demo account. (Demo password is: demo123)" };
        }
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(matchedDemo));
        return {
          success: true,
          user: matchedDemo,
          isDemo: true
        };
      }

      return {
        success: false,
        error: `No registered account found for '${cleanId}'. Please create a new registration.`
      };
    } catch (err) {
      console.error("[AuthManager] Login exception:", err);
      return {
        success: false,
        error: err.message || "Failed to log in."
      };
    }
  },

  // Update Profile with strict quota rules:
  // - Role Change: Max 2 times total
  // - Name Change: Max 2 times total
  // - Email: Unlimited
  // - Avatar / Display Photo: Unlimited
  // - Location (State & District): Unlimited
  // - Commodity: Unlimited
  async updateProfile(formData) {
    const currentUser = this.getCurrentUser();
    if (!currentUser) return { success: false, error: "No user logged in." };

    let roleCount = currentUser.role_change_count || 0;
    let nameCount = currentUser.name_change_count || 0;

    const newName = (formData.name !== undefined ? formData.name : currentUser.name).trim();
    const newRole = formData.role !== undefined ? formData.role : currentUser.role;

    // Validate Name Change Quota
    if (newName !== currentUser.name) {
      if (nameCount >= 2) {
        return {
          success: false,
          error: "Name change limit reached. You can only update your account name a maximum of 2 times."
        };
      }
      nameCount += 1;
    }

    // Validate Role Change Quota
    if (newRole !== currentUser.role) {
      if (roleCount >= 2) {
        return {
          success: false,
          error: "Role change limit reached. You can only update your account role a maximum of 2 times."
        };
      }
      roleCount += 1;
    }

    const coords = (formData.state && typeof GeoData !== "undefined" && GeoData.getStateCoords)
      ? GeoData.getStateCoords(formData.state)
      : { lat: currentUser.lat, lng: currentUser.lng };

    const updatedFields = {
      name: newName,
      name_change_count: nameCount,
      role: newRole,
      role_change_count: roleCount,
      email: formData.email !== undefined ? formData.email.trim().toLowerCase() : currentUser.email,
      avatar_url: formData.avatar_url !== undefined ? formData.avatar_url : (currentUser.avatar_url || "ðŸ‘¨â€ðŸŒ¾"),
      state: formData.state || currentUser.state,
      district: formData.district ? formData.district.trim() : currentUser.district,
      commodity: formData.commodity || currentUser.commodity,
      lat: coords.lat,
      lng: coords.lng
    };

    try {
      if (typeof CodingJemDB !== "undefined" && CodingJemDB && typeof CodingJemDB.updateUserProfile === "function" && CodingJemDB.isConfigured() && currentUser.mobile) {
        const dbRes = await CodingJemDB.updateUserProfile(currentUser.mobile, updatedFields);
        if (!dbRes.success && dbRes.error) {
          console.warn("[AuthManager] Supabase update returned error, updating locally:", dbRes.error);
        }
      }

      const mergedUser = {
        ...currentUser,
        ...updatedFields
      };

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(mergedUser));
      return { success: true, user: mergedUser };
    } catch (err) {
      console.error("[AuthManager] Exception in updateProfile:", err);
      return { success: false, error: err.message || "Failed to update profile." };
    }
  },

  // Clear stored session and redirect to auth
  logout() {
    localStorage.removeItem(this.STORAGE_KEY);
    window.location.href = "/auth.html";
  }
};

// Global export
if (typeof window !== "undefined") {
  window.AuthManager = AuthManager;
}

