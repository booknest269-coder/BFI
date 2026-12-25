/* ==========================================================================
   BookNest — Data layer
   Mock data (fallback) + async Supabase initialization.
   ========================================================================== */

const BOOKNEST_DATA = {
  featured: [],
  hotels: [],
  cities: [],
  session: { user: null, token: null },
  bookings: []
};

// ---- Mock fallback data (used if Supabase is not configured) ----
const MOCK_FEATURED = [
  {
    id: "grand-plaza-new-york",
    name: "Grand Plaza Hotel",
    city: "New York",
    country: "USA",
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80",
    rating: 4.7,
    reviews: 128,
    stars: 5,
    price: 249,
    priceLabel: "From $249/night",
    tags: ["Luxury", "City center", "Spa"],
    amenities: ["Free Wi‑Fi", "Swimming pool", "Spa", "Parking", "Breakfast", "24/7 room service"],
    description: "Experience timeless elegance at Grand Plaza Hotel, a landmark property blending classic charm with modern comfort. Our spacious rooms feature plush bedding, floor-to-ceiling windows, and city views. Enjoy the rooftop pool, full-service spa, and award-winning dining — all steps from the city's top attractions.",
    address: "123 Luxury Avenue, New York, NY 10001",
    location: { lat: 40.7589, lng: -73.9851 },
    rooms: [
      { id: "r1", type: "Deluxe King Room", guests: 2, beds: 1, size: "350 sq ft", price: 249, available: true, amenities: ["King bed", "City view", "Free Wi‑Fi", "Flat-screen TV", "Minibar", "Coffee maker"] },
      { id: "r2", type: "Executive Suite", guests: 4, beds: 2, size: "650 sq ft", price: 420, available: true, amenities: ["King bed", "Sofa bed", "City view", "Free Wi‑Fi", "Flat-screen TV", "Minibar", "Coffee maker", "Separate living area"] },
      { id: "r3", type: "Presidential Suite", guests: 6, beds: 3, size: "1200 sq ft", price: 850, available: false, amenities: ["King bed", "2 twin beds", "City view", "Free Wi‑Fi", "Flat-screen TV", "Minibar", "Coffee maker", "Separate living area", "Butler service"] }
    ],
    reviewsList: [
      { id: "rv1", guestName: "Sarah M.", rating: 5, date: "March 12, 2026", comment: "Absolutely stunning hotel. The room was spotless, the staff were incredibly friendly, and the rooftop pool had the best views of the city. Highly recommend!" },
      { id: "rv2", guestName: "James L.", rating: 4, date: "February 28, 2026", comment: "Great location in the heart of Manhattan. The bed was comfortable and breakfast was delicious. Only downside was street noise at night." },
      { id: "rv3", guestName: "Elena R.", rating: 5, date: "February 10, 2026", comment: "Luxurious from start to finish. The spa treatment was incredible and the concierge helped us book great restaurants. Will definitely return." }
    ]
  },
  {
    id: "ocean-view-miami",
    name: "Ocean View Resort",
    city: "Miami",
    country: "USA",
    image: "https://images.unsplash.com/photo-1551882644-ff7e0c82ed05?auto=format&fit=crop&w=600&q=80",
    rating: 4.5,
    reviews: 94,
    stars: 4,
    price: 189,
    priceLabel: "From $189/night",
    tags: ["Beachfront", "Resort", "Family-friendly"],
    amenities: ["Free Wi‑Fi", "Swimming pool", "Beach access", "Parking", "Spa", "Kids club"],
    description: "Wake up to ocean views at this beachfront resort in Miami. Spacious rooms with private balconies, multiple swimming pools, and direct beach access make this perfect for families and couples alike.",
    address: "4500 Ocean Drive, Miami Beach, FL 33139",
    location: { lat: 25.7907, lng: -80.1300 },
    rooms: [
      { id: "r4", type: "Ocean View Room", guests: 2, beds: 2, size: "320 sq ft", price: 189, available: true, amenities: ["Queen beds", "Ocean view", "Free Wi‑Fi", "Balcony", "Flat-screen TV", "Mini fridge"] },
      { id: "r5", type: "Family Suite", guests: 6, beds: 3, size: "550 sq ft", price: 310, available: true, amenities: ["Queen beds", "Sofa bed", "Ocean view", "Free Wi‑Fi", "Balcony", "Flat-screen TV", "Mini fridge", "Kitchenette"] }
    ],
    reviewsList: [
      { id: "rv4", guestName: "Marcus T.", rating: 5, date: "March 5, 2026", comment: "Best beach resort we've stayed at. The ocean view from our balcony was incredible every morning. Staff was friendly and helpful." },
      { id: "rv5", guestName: "Linda K.", rating: 4, date: "February 20, 2026", comment: "Beautiful property with great pools. Beach access was convenient. Room was clean and spacious. Would stay again." }
    ]
  },
  {
    id: "skyline-lofts-chicago",
    name: "Skyline Lofts",
    city: "Chicago",
    country: "USA",
    image: "https://images.unsplash.com/photo-1502691876327-5b62120ef8ab?auto=format&fit=crop&w=600&q=80",
    rating: 4.8,
    reviews: 67,
    stars: 4,
    price: 215,
    priceLabel: "From $215/night",
    tags: ["Boutique", "Downtown", "Modern"],
    amenities: ["Free Wi‑Fi", "Rooftop bar", "Fitness center", "Pet-friendly", "Business center"],
    description: "Modern boutique hotel in downtown Chicago with stunning skyline views. Each room is designed with contemporary style and premium amenities. Perfect for business travelers and weekend getaways.",
    address: "333 Wacker Drive, Chicago, IL 60606",
    location: { lat: 41.8837, lng: -87.6328 },
    rooms: [
      { id: "r6", type: "Studio Loft", guests: 2, beds: 1, size: "400 sq ft", price: 215, available: true, amenities: ["King bed", "City view", "Free Wi‑Fi", "Flat-screen TV", "Kitchenette", "Work desk"] },
      { id: "r7", type: "One-Bedroom Loft", guests: 4, beds: 2, size: "650 sq ft", price: 340, available: true, amenities: ["King bed", "Sofa bed", "City view", "Free Wi‑Fi", "Flat-screen TV", "Full kitchen", "Washer/dryer", "Work desk"] }
    ],
    reviewsList: [
      { id: "rv6", guestName: "David P.", rating: 5, date: "March 1, 2026", comment: "Modern, clean, and perfectly located for business meetings. The rooftop bar is a great spot to unwind after a long day." },
      { id: "rv7", guestName: "Rachel S.", rating: 5, date: "February 15, 2026", comment: "Loved the design of this boutique hotel. Great location near the Magnificent Mile. Staff went above and beyond." }
    ]
  },
  {
    id: "golden-stay-san-francisco",
    name: "Golden Stay Inn",
    city: "San Francisco",
    country: "USA",
    image: "https://images.unsplash.com/photo-1556740734-94e883d5e62b?auto=format&fit=crop&w=600&q=80",
    rating: 4.3,
    reviews: 156,
    stars: 3,
    price: 155,
    priceLabel: "From $155/night",
    tags: ["Budget-friendly", "Cozy", "Near attractions"],
    amenities: ["Free Wi‑Fi", "Breakfast included", "Pet-friendly", "Laundry"],
    description: "A cozy, budget-friendly inn located near San Francisco's top attractions. Clean, comfortable rooms with all the essentials for a pleasant stay in the city by the bay.",
    address: "789 Lombard Street, San Francisco, CA 94133",
    location: { lat: 37.8025, lng: -122.4187 },
    rooms: [
      { id: "r8", type: "Standard Room", guests: 2, beds: 2, size: "220 sq ft", price: 155, available: true, amenities: ["Queen beds", "Free Wi‑Fi", "Flat-screen TV", "Mini fridge", "Coffee maker"] },
      { id: "r9", type: "Deluxe Room", guests: 3, beds: 2, size: "280 sq ft", price: 195, available: true, amenities: ["Queen beds", "City view", "Free Wi‑Fi", "Flat-screen TV", "Mini fridge", "Coffee maker", "Work desk"] }
    ],
    reviewsList: [
      { id: "rv8", guestName: "Tom B.", rating: 4, date: "March 10, 2026", comment: "Good value for the price. Clean rooms, friendly staff, and close to Fisherman's Wharf. Breakfast was a nice bonus." },
      { id: "rv9", guestName: "Anna W.", rating: 4, date: "February 25, 2026", comment: "Comfortable and affordable. The location made it easy to explore San Francisco without a car." }
    ]
  }
];

const MOCK_CITIES = [
  { id: "new-york", name: "New York", country: "USA", image: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=600&q=80", hotelCount: 240, description: "The city that never sleeps — iconic landmarks, world-class dining, and endless entertainment." },
  { id: "miami", name: "Miami", country: "USA", image: "https://images.unsplash.com/photo-1531047792865-a8b659bb162d?auto=format&fit=crop&w=600&q=80", hotelCount: 180, description: "Sun-soaked beaches, art deco architecture, and vibrant nightlife." },
  { id: "chicago", name: "Chicago", country: "USA", image: "https://images.unsplash.com/photo-1529257787061-e8628361dc6c?auto=format&fit=crop&w=600&q=80", hotelCount: 140, description: "Bold architecture, deep-dish pizza, and a thriving arts scene on Lake Michigan." },
  { id: "san-francisco", name: "San Francisco", country: "USA", image: "https://images.unsplash.com/photo-1527997739242-166622d89019?auto=format&fit=crop&w=600&q=80", hotelCount: 110, description: "Golden Gate Bridge, cable cars, and eclectic neighborhoods on a scenic peninsula." },
  { id: "los-angeles", name: "Los Angeles", country: "USA", image: "https://images.unsplash.com/photo-1518589687181-6e9236072179?auto=format&fit=crop&w=600&q=80", hotelCount: 200, description: "Hollywood glamour, sun-kissed beaches, and endless cultural attractions." },
  { id: "las-vegas", name: "Las Vegas", country: "USA", image: "https://images.unsplash.com/photo-1529189670775-e19397039819?auto=format&fit=crop&w=600&q=80", hotelCount: 160, description: "World-famous resorts, dazzling entertainment, and round-the-clock excitement." }
];

const MOCK_BOOKINGS = [
  {
    id: "BK-2026-0842",
    hotelId: "grand-plaza-new-york",
    hotelName: "Grand Plaza Hotel",
    hotelCity: "New York",
    hotelImage: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=200&q=80",
    checkin: "Sep 15, 2026",
    checkout: "Sep 17, 2026",
    nights: 2,
    guests: 2,
    roomType: "Deluxe King Room",
    total: 585,
    status: "confirmed",
    dateBooked: "March 1, 2026",
    cancelable: true
  },
  {
    id: "BK-2026-0731",
    hotelId: "ocean-view-miami",
    hotelName: "Ocean View Resort",
    hotelCity: "Miami",
    hotelImage: "https://images.unsplash.com/photo-1551882644-ff7e0c82ed05?auto=format&fit=crop&w=200&q=80",
    checkin: "Jun 10, 2026",
    checkout: "Jun 14, 2026",
    nights: 4,
    guests: 4,
    roomType: "Family Suite",
    total: 1240,
    status: "completed",
    dateBooked: "May 15, 2026",
    cancelable: false
  }
];

// ---- Load mock data into BOOKNEST_DATA ----
function loadMockData() {
  BOOKNEST_DATA.featured = MOCK_FEATURED.map(h => ({ ...h }));
  BOOKNEST_DATA.hotels = MOCK_FEATURED.map(h => ({ ...h }));
  BOOKNEST_DATA.cities = MOCK_CITIES;
  BOOKNEST_DATA.bookings = MOCK_BOOKINGS;
}

// ---- Async: initialize from Supabase if configured ----
window.initBookNestData = async function () {
  // Always load mock first so the UI isn't blank
  loadMockData();

  if (typeof window.BookNestAPI === "undefined" || !window.BookNestAPI.isConfigured()) {
    console.log("Using mock data (Supabase not configured)");
    return;
  }

  try {
    const api = window.BookNestAPI;

    // Load hotels
    const hotels = await api.fetchHotels({});
    if (hotels && hotels.length > 0) {
      BOOKNEST_DATA.hotels = hotels.map(h => ({
        id: h.id,
        name: h.name,
        city: h.city,
        country: h.country,
        image: h.image_url,
        rating: Number(h.rating) || 0,
        reviews: h.reviews_count || 0,
        stars: h.stars || 3,
        price: h.price_per_night || 0,
        priceLabel: `From $${h.price_per_night}/night`,
        tags: [],
        amenities: h.amenities || [],
        description: h.description || "",
        address: h.address || "",
        location: { lat: Number(h.location_lat) || 0, lng: Number(h.location_lng) || 0 },
        rooms: [],
        reviewsList: []
      }));
      BOOKNEST_DATA.featured = [...BOOKNEST_DATA.hotels];
    }

    // Load cities (mock for now — you can add a cities table later)
    BOOKNEST_DATA.cities = MOCK_CITIES;

    // Load current user session
    const user = await api.getCurrentUser();
    if (user) {
      const profile = await api.getProfile();
      BOOKNEST_DATA.session.user = { id: user.id, email: user.email, name: profile ? profile.full_name : "" };
      BOOKNEST_DATA.session.token = user.access_token || null;
    }

    // Load user bookings if logged in
    if (BOOKNEST_DATA.session.user) {
      const bookings = await api.fetchUserBookings();
      if (bookings && bookings.length > 0) {
        BOOKNEST_DATA.bookings = bookings.map(b => ({
          id: b.id,
          hotelId: b.hotel_id,
          hotelName: (b.hotels && b.hotels.name) || "Hotel",
          hotelCity: (b.hotels && b.hotels.city) || "",
          hotelImage: (b.hotels && b.hotels.image_url) || "",
          checkin: new Date(b.check_in).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
          checkout: new Date(b.check_out).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
          nights: b.nights,
          guests: b.guests,
          roomType: "Room",
          total: b.total_price || 0,
          status: b.status,
          dateBooked: new Date(b.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
          cancelable: b.status === "confirmed"
        }));
      }
    }

    console.log("✅ Data loaded from Supabase");
  } catch (err) {
    console.error("Failed to load from Supabase, using mock data:", err);
  }
};

// ---- Helpers (unchanged) ----
window.formatCurrency = function (amount) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount || 0);
};

window.formatDate = function (dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

window.starsHTML = function (rating) {
  const full = Math.floor(rating || 0);
  let html = "";
  for (let i = 0; i < 5; i++) {
    html += `<span class="star ${i < full ? "" : "star--empty"}" aria-hidden="true">★</span>`;
  }
  return `<span class="rating-stars" aria-label="Rating ${rating} out of 5">${html}</span>`;
};

window.showToast = function (message, type = "success") {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = `toast toast--${type}`;
  toast.setAttribute("role", "alert");
  toast.innerHTML = `<span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    setTimeout(() => toast.remove(), 300);
  }, 4000);
};

window.debounce = function (fn, wait) {
  let t;
  return function (...args) {
    clearTimeout(t);
    t = setTimeout(() => fn.apply(this, args), wait);
  };
};

// Escape helper
window.escapeHtml = function (text) {
  if (!text) return "";
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
};

// Load mock data immediately (synchronous fallback)
loadMockData();

// Expose BOOKNEST_DATA globally for main.js
window.BOOKNEST_DATA = BOOKNEST_DATA;
