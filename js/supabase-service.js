// ============================================================================
// BookNest — Supabase Service Layer
// All database operations go through here. Falls back to mock data if
// Supabase is not configured.
// ============================================================================

(function () {
  "use strict";

  let supabaseClient = null;
  let isConfigured = false;

  // Initialize Supabase client if configured
  function initSupabase() {
    if (
      typeof window.SUPABASE_CONFIG === "undefined" ||
      window.SUPABASE_CONFIG.supabaseUrl.includes("YOUR_PROJECT_REF")
    ) {
      isConfigured = false;
      return null;
    }

    try {
      // supabase-js must be loaded via CDN in HTML <script> tag
      if (typeof window.supabase === "undefined") {
        console.warn("supabase-js not loaded. Add the CDN script to your HTML.");
        isConfigured = false;
        return null;
      }

      supabaseClient = window.supabase.createClient(
        window.SUPABASE_CONFIG.supabaseUrl,
        window.SUPABASE_CONFIG.supabaseAnonKey
      );
      isConfigured = true;
      console.log("✅ Supabase connected");
      return supabaseClient;
    } catch (err) {
      console.error("Supabase init failed:", err);
      isConfigured = false;
      return null;
    }
  }

  // ------------------------------------------------------------
  // Auth
  // ------------------------------------------------------------
  async function signUp(email, password, fullName) {
    if (!isConfigured) throw new Error("Supabase not configured");

    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } }
    });
    if (error) throw error;
    return data;
  }

  async function signIn(email, password) {
    if (!isConfigured) throw new Error("Supabase not configured");

    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email,
      password
    });
    if (error) throw error;
    return data;
  }

  async function signOut() {
    if (!isConfigured) return;
    await supabaseClient.auth.signOut();
  }

  async function getCurrentUser() {
    if (!isConfigured) return null;
    const { data } = await supabaseClient.auth.getUser();
    return data.user;
  }

  async function getProfile() {
    if (!isConfigured) return null;
    const user = await getCurrentUser();
    if (!user) return null;

    const { data, error } = await supabaseClient
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();
    if (error) return null;
    return data;
  }

  // ------------------------------------------------------------
  // Hotels
  // ------------------------------------------------------------
  async function fetchHotels(filters = {}) {
    if (!isConfigured) return BOOKNEST_DATA.hotels || [];

    let query = supabaseClient.from("hotels").select("*").eq("is_active", true);

    if (filters.city) {
      query = query.ilike("city", `%${filters.city}%`);
    }
    if (filters.maxPrice) {
      query = query.lte("price_per_night", filters.maxPrice);
    }
    if (filters.stars && filters.stars.length > 0) {
      query = query.in("stars", filters.stars);
    }
    if (filters.minRating) {
      query = query.gte("rating", filters.minRating);
    }

    const { data, error } = await query.order("rating", { ascending: false });
    if (error) throw error;
    return data || [];
  }

  async function fetchHotelById(hotelId) {
    if (!isConfigured) {
      return (BOOKNEST_DATA.hotels || []).find((h) => h.id === hotelId) || null;
    }

    const { data, error } = await supabaseClient
      .from("hotels")
      .select("*")
      .eq("id", hotelId)
      .single();
    if (error) throw error;
    return data;
  }

  async function fetchRoomsForHotel(hotelId) {
    if (!isConfigured) {
      const hotel = (BOOKNEST_DATA.hotels || []).find((h) => h.id === hotelId);
      return hotel ? hotel.rooms || [] : [];
    }

    const { data, error } = await supabaseClient
      .from("rooms")
      .select("*")
      .eq("hotel_id", hotelId)
      .eq("is_available", true);
    if (error) throw error;
    return data || [];
  }

  async function fetchReviewsForHotel(hotelId) {
    if (!isConfigured) {
      const hotel = (BOOKNEST_DATA.hotels || []).find((h) => h.id === hotelId);
      return hotel ? hotel.reviewsList || [] : [];
    }

    const { data, error } = await supabaseClient
      .from("reviews")
      .select("*, profiles(full_name)")
      .eq("hotel_id", hotelId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data || [];
  }

  // ------------------------------------------------------------
  // Bookings
  // ------------------------------------------------------------
  async function createBooking(booking) {
    if (!isConfigured) throw new Error("Supabase not configured");

    const user = await getCurrentUser();
    if (!user) throw new Error("Not authenticated");

    const bookingRef = "BK-" + Date.now().toString().slice(-6);

    const { data, error } = await supabaseClient
      .from("bookings")
      .insert([
        {
          user_id: user.id,
          hotel_id: booking.hotelId,
          room_id: booking.roomId,
          check_in: booking.checkIn,
          check_out: booking.checkOut,
          nights: booking.nights,
          guests: booking.guests,
          total_price: booking.totalPrice,
          status: "confirmed",
          booking_reference: bookingRef
        }
      ])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async function fetchUserBookings() {
    if (!isConfigured) return BOOKNEST_DATA.bookings || [];

    const user = await getCurrentUser();
    if (!user) return [];

    const { data, error } = await supabaseClient
      .from("bookings")
      .select("*, hotels(name, city, image_url)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data || [];
  }

  async function cancelBooking(bookingId) {
    if (!isConfigured) throw new Error("Supabase not configured");

    const { data, error } = await supabaseClient
      .from("bookings")
      .update({ status: "cancelled" })
      .eq("id", bookingId);
    if (error) throw error;
    return data;
  }

  // ------------------------------------------------------------
  // Reviews
  // ------------------------------------------------------------
  async function submitReview(hotelId, rating, comment) {
    if (!isConfigured) throw new Error("Supabase not configured");

    const user = await getCurrentUser();
    if (!user) throw new Error("Not authenticated");

    const { data, error } = await supabaseClient
      .from("reviews")
      .insert([
        {
          hotel_id: hotelId,
          user_id: user.id,
          rating: rating,
          comment: comment
        }
      ])
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  // ------------------------------------------------------------
  // Expose globally
  // ------------------------------------------------------------
  window.BookNestAPI = {
    init: initSupabase,
    isConfigured: () => isConfigured,
    getClient: () => supabaseClient,
    signUp,
    signIn,
    signOut,
    getCurrentUser,
    getProfile,
    fetchHotels,
    fetchHotelById,
    fetchRoomsForHotel,
    fetchReviewsForHotel,
    createBooking,
    fetchUserBookings,
    cancelBooking,
    submitReview
  };

  // Auto-init on load
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initSupabase);
    } else {
      initSupabase();
    }
  }
})();
