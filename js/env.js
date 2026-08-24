// CodingJem Environment Configuration Repository
// Edit this file locally to supply production API keys and tokens.
// Alternatively, configure credentials dynamically in the Admin Dashboard or Auth UI.

window.ENV = {
  // Supabase Cloud PostgreSQL Database Configuration
  // Replace with your Supabase Project URL and Anon/Public Key from Project Settings > API
  SUPABASE_URL: localStorage.getItem("agri_env_supabase_url") || "https://xyzcompany.supabase.co",
  SUPABASE_ANON_KEY: localStorage.getItem("agri_env_supabase_key") || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",

  // External Indian Government & Weather APIs
  DATA_GOV_API_KEY: localStorage.getItem("agri_env_datagov_key") || "579b464db66ec23bdd000001431254b0dfe14c10521f8b5afbcf6bec",
  DATA_GOV_YIELD_RESOURCE_ID: "9ef84268-d588-465a-a308-a864a43d0070",
  BHUVAN_API_TOKEN: localStorage.getItem("agri_env_bhuvan_token") || "190ca8c143a5ed5b192bb26b010892b7b653596c",
  BHUVAN_LAYER_ID: "lulc:CH_LULC50K_1516",
  OPENWEATHER_API_KEY: localStorage.getItem("agri_env_openweather_key") || "3ebd5cd6aa74af55a9a7601835457d92"
};

