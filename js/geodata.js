// ============================================================
// Geodata â€” Indian States/UTs with centroids & district lists
// Used by registration form and OpenWeather location lookup
// ============================================================

const GeoData = {
  // State list with approximate centroid lat/lng for OpenWeather
  states: [
    { name: "Andhra Pradesh",        lat: 15.9129, lng: 79.7400 },
    { name: "Arunachal Pradesh",     lat: 27.1004, lng: 93.6167 },
    { name: "Assam",                 lat: 26.2006, lng: 92.9376 },
    { name: "Bihar",                 lat: 25.0961, lng: 85.3131 },
    { name: "Chhattisgarh",         lat: 21.2787, lng: 81.8661 },
    { name: "Goa",                   lat: 15.2993, lng: 74.1240 },
    { name: "Gujarat",               lat: 22.2587, lng: 71.1924 },
    { name: "Haryana",               lat: 29.0588, lng: 76.0856 },
    { name: "Himachal Pradesh",      lat: 31.1048, lng: 77.1734 },
    { name: "Jharkhand",             lat: 23.6102, lng: 85.2799 },
    { name: "Karnataka",             lat: 15.3173, lng: 75.7139 },
    { name: "Kerala",                lat: 10.8505, lng: 76.2711 },
    { name: "Madhya Pradesh",        lat: 22.9734, lng: 78.6569 },
    { name: "Maharashtra",           lat: 19.7515, lng: 75.7139 },
    { name: "Manipur",               lat: 24.6637, lng: 93.9063 },
    { name: "Meghalaya",             lat: 25.4670, lng: 91.3662 },
    { name: "Mizoram",               lat: 23.1645, lng: 92.9376 },
    { name: "Nagaland",              lat: 26.1584, lng: 94.5624 },
    { name: "Odisha",                lat: 20.9517, lng: 85.0985 },
    { name: "Punjab",                lat: 31.1471, lng: 75.3412 },
    { name: "Rajasthan",             lat: 27.0238, lng: 74.2179 },
    { name: "Sikkim",                lat: 27.5330, lng: 88.5122 },
    { name: "Tamil Nadu",            lat: 11.1271, lng: 78.6569 },
    { name: "Telangana",             lat: 18.1124, lng: 79.0193 },
    { name: "Tripura",               lat: 23.9408, lng: 91.9882 },
    { name: "Uttar Pradesh",         lat: 26.8467, lng: 80.9462 },
    { name: "Uttarakhand",           lat: 30.0668, lng: 79.0193 },
    { name: "West Bengal",           lat: 22.9868, lng: 87.8550 },
    // Union Territories
    { name: "Andaman & Nicobar Islands", lat: 11.7401, lng: 92.6586 },
    { name: "Chandigarh",            lat: 30.7333, lng: 76.7794 },
    { name: "Dadra & Nagar Haveli",  lat: 20.1809, lng: 73.0169 },
    { name: "Daman & Diu",          lat: 20.4283, lng: 72.8397 },
    { name: "Delhi",                 lat: 28.6139, lng: 77.2090 },
    { name: "Jammu & Kashmir",       lat: 33.7782, lng: 76.5762 },
    { name: "Ladakh",                lat: 34.1526, lng: 77.5771 },
    { name: "Lakshadweep",           lat: 10.5667, lng: 72.6417 },
    { name: "Puducherry",            lat: 11.9416, lng: 79.8083 }
  ],

  // Key districts per state (top agricultural districts)
  districts: {
    "Andhra Pradesh":   ["Guntur","Krishna","West Godavari","East Godavari","Kurnool","Nellore","Prakasam","Chittoor","Anantapur","Kadapa"],
    "Arunachal Pradesh":["Itanagar","Tawang","West Siang","East Siang","Lohit","Changlang"],
    "Assam":            ["Kamrup","Nagaon","Sonitpur","Barpeta","Darrang","Cachar","Dibrugarh","Jorhat","Sivasagar","Tinsukia"],
    "Bihar":            ["Patna","Gaya","Muzaffarpur","Bhagalpur","Darbhanga","Nalanda","Vaishali","Saran","Rohtas","Aurangabad"],
    "Chhattisgarh":    ["Raipur","Bilaspur","Durg","Rajnandgaon","Janjgir-Champa","Baloda Bazar","Mahasamund","Raigarh","Korba","Surguja"],
    "Goa":              ["North Goa","South Goa"],
    "Gujarat":          ["Ahmedabad","Surat","Vadodara","Rajkot","Anand","Kheda","Mehsana","Gandhinagar","Junagadh","Amreli"],
    "Haryana":          ["Karnal","Panipat","Hisar","Rohtak","Ambala","Kurukshetra","Sirsa","Bhiwani","Fatehabad","Yamunanagar"],
    "Himachal Pradesh": ["Shimla","Kangra","Mandi","Kullu","Hamirpur","Una","Solan","Sirmaur","Bilaspur","Chamba"],
    "Jharkhand":        ["Ranchi","Dhanbad","Bokaro","Jamshedpur","Hazaribagh","Giridih","Deoghar","Dumka","Palamu","Gumla"],
    "Karnataka":        ["Dharwad","Belagavi","Kalaburagi","Tumkur","Hassan","Mysuru","Bengaluru Rural","Chitradurga","Haveri","Raichur"],
    "Kerala":           ["Thiruvananthapuram","Ernakulam","Thrissur","Malappuram","Kozhikode","Kannur","Palakkad","Alappuzha","Kollam","Kottayam"],
    "Madhya Pradesh":   ["Indore","Bhopal","Ujjain","Gwalior","Jabalpur","Vidisha","Sehore","Hoshangabad","Chhindwara","Rewa"],
    "Maharashtra":      ["Pune","Nashik","Aurangabad","Nagpur","Amravati","Solapur","Satara","Kolhapur","Jalgaon","Ahmednagar"],
    "Manipur":          ["Imphal West","Imphal East","Bishnupur","Thoubal","Churachandpur"],
    "Meghalaya":        ["East Khasi Hills","West Khasi Hills","Ri Bhoi","Jaintia Hills"],
    "Mizoram":          ["Aizawl","Lunglei","Serchhip","Champhai"],
    "Nagaland":         ["Kohima","Dimapur","Mokokchung","Wokha"],
    "Odisha":           ["Cuttack","Bhubaneswar","Berhampur","Sambalpur","Balasore","Kendrapara","Bargarh","Mayurbhanj","Koraput","Sundargarh"],
    "Punjab":           ["Ludhiana","Amritsar","Jalandhar","Patiala","Bathinda","Sangrur","Ferozepur","Moga","Fatehgarh Sahib","Gurdaspur"],
    "Rajasthan":        ["Jaipur","Jodhpur","Kota","Ajmer","Bikaner","Udaipur","Nagaur","Barmer","Hanumangarh","Sri Ganganagar"],
    "Sikkim":           ["East Sikkim","West Sikkim","North Sikkim","South Sikkim"],
    "Tamil Nadu":       ["Coimbatore","Salem","Madurai","Tiruchirappalli","Erode","Tirunelveli","Vellore","Thanjavur","Dindigul","Kancheepuram"],
    "Telangana":        ["Hyderabad","Warangal","Karimnagar","Nizamabad","Nalgonda","Khammam","Mahabubnagar","Adilabad","Medak","Rangareddy"],
    "Tripura":          ["West Tripura","South Tripura","North Tripura","Gomati"],
    "Uttar Pradesh":    ["Lucknow","Agra","Varanasi","Kanpur","Allahabad","Meerut","Bareilly","Aligarh","Moradabad","Gorakhpur"],
    "Uttarakhand":      ["Dehradun","Haridwar","Nainital","Udham Singh Nagar","Pauri Garhwal","Tehri Garhwal","Almora","Chamoli"],
    "West Bengal":      ["Kolkata","Bardhaman","Murshidabad","Malda","Nadia","Hooghly","Birbhum","Bankura","Midnapore","Cooch Behar"],
    "Andaman & Nicobar Islands": ["South Andaman","North & Middle Andaman","Nicobar"],
    "Chandigarh":       ["Chandigarh"],
    "Dadra & Nagar Haveli": ["Dadra & Nagar Haveli"],
    "Daman & Diu":     ["Daman","Diu"],
    "Delhi":            ["Central Delhi","East Delhi","New Delhi","North Delhi","North East Delhi","North West Delhi","South Delhi","South East Delhi","South West Delhi","West Delhi"],
    "Jammu & Kashmir":  ["Srinagar","Jammu","Baramulla","Anantnag","Pulwama","Kupwara","Budgam","Udhampur","Rajouri","Poonch"],
    "Ladakh":           ["Leh","Kargil"],
    "Lakshadweep":      ["Lakshadweep"],
    "Puducherry":       ["Puducherry","Karaikal","Mahe","Yanam"]
  },

  /**
   * Returns {lat, lng} centroid for a given state name.
   * Falls back to India centre if not found.
   */
  getStateCoords(stateName) {
    const s = this.states.find(st => st.name === stateName);
    return s ? { lat: s.lat, lng: s.lng } : { lat: 22.5, lng: 78.5 };
  },

  /**
   * Returns array of district names for the given state.
   */
  getDistricts(stateName) {
    return this.districts[stateName] || [];
  }
};

// Global export
if (typeof window !== "undefined") {
  window.GeoData = GeoData;
}

