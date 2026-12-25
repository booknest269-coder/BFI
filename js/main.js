/* ==========================================================================
   BookNest — Main application JavaScript
   Handles navigation, search, filters, hotel detail, booking, auth, bookings.
   Now async-aware: waits for Supabase data before rendering.
   ========================================================================== */

(function () {
  "use strict";

  // ------------------------------------------------------------
  // Initialize: wait for data, then run all page logic
  // ------------------------------------------------------------
  async function initApp() {
    // Wait for data to load (Supabase or mock)
    if (typeof window.initBookNestData === "function") {
      await window.initBookNestData();
    }

    runAll();
  }

  function runAll() {
    initMobileNav();
    initHomeSearch();
    initSearchPage();
    renderFeaturedAndCities();
    initHotelDetail();
    initLightbox();
    initBookingForm();
    initPaymentForm();
    initAuthForms();
    initBookingsPage();
    initConfirmationPage();
    initCancelModal();
  }

  // ------------------------------------------------------------
  // Mobile navigation
  // ------------------------------------------------------------
  function initMobileNav() {
    const navToggle = document.getElementById("nav-toggle");
    const navPanel = document.getElementById("nav-panel");
    const navClose = document.getElementById("nav-close");
    const navBackdrop = document.getElementById("nav-backdrop");

    if (navToggle && navPanel) {
      navToggle.addEventListener("click", () => {
        const isOpen = navPanel.classList.toggle("is-open");
        navToggle.setAttribute("aria-expanded", isOpen);
        navPanel.setAttribute("aria-hidden", !isOpen);
        if (navBackdrop) navBackdrop.style.display = isOpen ? "block" : "none";
      });
    }
    if (navClose && navPanel) {
      navClose.addEventListener("click", () => {
        navPanel.classList.remove("is-open");
        if (navToggle) navToggle.setAttribute("aria-expanded", "false");
        navPanel.setAttribute("aria-hidden", "true");
        if (navBackdrop) navBackdrop.style.display = "none";
      });
    }
    if (navBackdrop) {
      navBackdrop.addEventListener("click", () => {
        navPanel.classList.remove("is-open");
        if (navToggle) navToggle.setAttribute("aria-expanded", "false");
        navPanel.setAttribute("aria-hidden", "true");
        if (navBackdrop) navBackdrop.style.display = "none";
      });
    }
    document.querySelectorAll(".nav-list a, .nav-menu a").forEach((link) => {
      link.addEventListener("click", () => {
        if (navPanel) navPanel.classList.remove("is-open");
        if (navToggle) navToggle.setAttribute("aria-expanded", "false");
        if (navPanel) navPanel.setAttribute("aria-hidden", "true");
        if (navBackdrop) navBackdrop.style.display = "none";
      });
    });
  }

  // ------------------------------------------------------------
  // Toast helper
  // ------------------------------------------------------------
  function showToast(message, type = "success") {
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
  }

  // ------------------------------------------------------------
  // Homepage search
  // ------------------------------------------------------------
  function initHomeSearch() {
    const homeSearch = document.getElementById("home-search");
    if (!homeSearch) return;

    const checkin = document.getElementById("checkin-home");
    const checkout = document.getElementById("checkout-home");
    const today = new Date().toISOString().split("T")[0];
    if (checkin) checkin.min = today;
    if (checkout) checkout.min = today;

    homeSearch.addEventListener("submit", (e) => {
      e.preventDefault();
      const dest = document.getElementById("dest-home").value.trim();
      const ci = document.getElementById("checkin-home").value;
      const co = document.getElementById("checkout-home").value;
      const guests = document.getElementById("guests-home").value;

      if (!ci || !co) {
        showToast("Please select check-in and check-out dates.", "error");
        return;
      }
      if (co <= ci) {
        showToast("Check-out date must be after check-in date.", "error");
        return;
      }

      const params = new URLSearchParams({ destination: dest, checkin: ci, checkout: co, guests: guests });
      window.location.href = "search.html?" + params.toString();
    });
  }

  // ------------------------------------------------------------
  // Search results page
  // ------------------------------------------------------------
  function initSearchPage() {
    const resultsGrid = document.getElementById("results-grid");
    const resultsSummary = document.getElementById("results-summary");
    if (!resultsGrid) return;

    const urlParams = new URLSearchParams(window.location.search);
    const destination = urlParams.get("destination") || "";
    const checkin = urlParams.get("checkin") || "";
    const checkout = urlParams.get("checkout") || "";
    const guests = urlParams.get("guests") || "";

    if (resultsSummary) {
      let summaryText = "Showing hotels";
      if (destination) summaryText += ` for "${destination}"`;
      if (checkin && checkout) summaryText += `, ${checkin} to ${checkout}`;
      if (guests) summaryText += `, ${guests}`;
      resultsSummary.textContent = summaryText + ".";
    }

    const hotels = window.BOOKNEST_DATA.hotels || [];
    let filtered = hotels;
    if (destination) {
      const d = destination.toLowerCase();
      filtered = filtered.filter(
        (h) => h.city.toLowerCase().includes(d) || h.name.toLowerCase().includes(d)
      );
    }

    function renderHotels(list) {
      resultsGrid.innerHTML = "";
      if (list.length === 0) {
        resultsGrid.innerHTML = `
          <div class="col-span-full text-center py-12">
            <div class="empty-state__icon text-4xl mb-4">🔍</div>
            <h2>No hotels found</h2>
            <p class="text-muted text-sm mb-6">Try adjusting your search or filters.</p>
            <button id="reset-search" class="btn btn--primary">Clear all filters</button>
          </div>
        `;
        const btn = document.getElementById("reset-search");
        if (btn) btn.addEventListener("click", () => {
          window.location.href = "search.html";
        });
        return;
      }
      list.forEach((hotel) => {
        const card = document.createElement("article");
        card.className = "card";
        card.innerHTML = `
          <div class="card__media">
            <img src="${escapeHtml(hotel.image)}" alt="${escapeHtml(hotel.name)}" loading="lazy">
            <span class="card__tag">${hotel.stars}★</span>
          </div>
          <div class="card__body">
            <div class="flex justify-between items-start mb-2">
              <h3>${escapeHtml(hotel.name)}</h3>
              <span class="badge badge--filled">${escapeHtml(hotel.priceLabel)}</span>
            </div>
            <div class="flex items-center gap-1 mb-1">
              ${window.starsHTML(hotel.rating)}
              <span class="text-xs text-muted ml-1">(${hotel.reviews} reviews)</span>
            </div>
            <p class="text-xs text-muted mb-3">${escapeHtml(hotel.city)}, ${escapeHtml(hotel.country)}</p>
            <div class="flex gap-2 mb-3" style="flex-wrap: wrap;">
              ${(hotel.tags || []).slice(0, 3).map((t) => `<span class="chip">${escapeHtml(t)}</span>`).join("")}
            </div>
          </div>
          <div class="card__footer">
            <a href="hotel.html?id=${escapeHtml(hotel.id)}" class="btn btn--primary btn--sm">View details</a>
          </div>
        `;
        resultsGrid.appendChild(card);
      });
    }

    renderHotels(filtered);

    // Filters (mobile)
    const filtersToggle = document.getElementById("filters-toggle");
    const filtersPanel = document.getElementById("filters-panel");
    const filtersCount = document.getElementById("filters-count");
    const filtersApply = document.getElementById("filters-apply");
    const filtersReset = document.getElementById("filters-reset");
    const tabList = document.getElementById("tab-list");
    const tabMap = document.getElementById("tab-map");
    const viewList = document.getElementById("view-list");
    const viewMap = document.getElementById("view-map");
    const mapDest = document.getElementById("map-dest");

    if (filtersToggle && filtersPanel) {
      const updateFiltersVisibility = () => {
        if (window.innerWidth <= 768) filtersToggle.classList.remove("hidden");
        else filtersToggle.classList.add("hidden");
      };
      updateFiltersVisibility();
      window.addEventListener("resize", updateFiltersVisibility);

      filtersToggle.addEventListener("click", () => {
        const expanded = filtersToggle.getAttribute("aria-expanded") === "true";
        filtersToggle.setAttribute("aria-expanded", !expanded);
        filtersPanel.classList.toggle("hidden");
      });
    }

    if (filtersApply) {
      filtersApply.addEventListener("click", () => {
        const priceMax = document.getElementById("price-filter").value;
        const stars = Array.from(document.querySelectorAll('input[name="stars"]:checked')).map((i) => i.value);
        const amenities = Array.from(document.querySelectorAll('input[name="amenity"]:checked')).map((i) => i.value);
        const rating = Array.from(document.querySelectorAll('input[name="rating"]:checked')).map((i) => i.value);

        let result = hotels;
        if (priceMax && priceMax < 1000) {
          result = result.filter((h) => h.price <= priceMax);
        }
        if (stars.length) {
          result = result.filter((h) => stars.includes(String(h.stars)));
        }
        if (amenities.length) {
          result = result.filter((h) =>
            amenities.some((a) => (h.amenities || []).some((am) => am.toLowerCase().includes(a.toLowerCase())))
          );
        }
        if (rating.length) {
          result = result.filter((h) => rating.some((r) => h.rating >= parseFloat(r)));
        }
        renderHotels(result);
        const count = [stars.length, amenities.length, rating.length].reduce((a, b) => a + b, 0);
        if (filtersCount) filtersCount.textContent = count;
        if (filtersPanel) filtersPanel.classList.add("hidden");
        if (filtersToggle) filtersToggle.setAttribute("aria-expanded", "false");
        showToast(`Showing ${result.length} result${result.length !== 1 ? "s" : ""}`);
      });
    }
    if (filtersReset) {
      filtersReset.addEventListener("click", () => {
        document.querySelectorAll('input[name="stars"], input[name="amenity"], input[name="rating"]').forEach((i) => (i.checked = false));
        document.getElementById("price-filter").value = 1000;
        if (filtersCount) filtersCount.textContent = 0;
        renderHotels(hotels);
        showToast("Filters reset");
      });
    }

    if (tabList && tabMap && viewList && viewMap) {
      tabList.addEventListener("click", () => {
        tabList.setAttribute("aria-selected", "true");
        tabMap.setAttribute("aria-selected", "false");
        viewList.classList.remove("hidden");
        viewMap.classList.add("hidden");
      });
      tabMap.addEventListener("click", () => {
        tabMap.setAttribute("aria-selected", "true");
        tabList.setAttribute("aria-selected", "false");
        viewList.classList.add("hidden");
        viewMap.classList.remove("hidden");
        if (mapDest) mapDest.textContent = destination || "your search";
      });
    }
    if (mapDest) mapDest.textContent = destination || "your search";
  }

  // ------------------------------------------------------------
  // Featured & cities grids (homepage)
  // ------------------------------------------------------------
  function renderFeaturedAndCities() {
    const featuredGrid = document.getElementById("featured-grid");
    const citiesGrid = document.getElementById("cities-grid");

    function renderCardGrid(containerId, items, type) {
      const container = document.getElementById(containerId);
      if (!container) return;
      container.innerHTML = "";
      items.forEach((item) => {
        const card = document.createElement("article");
        card.className = "card";
        if (type === "hotel") {
          card.innerHTML = `
            <div class="card__media">
              <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" loading="lazy">
              <span class="card__tag">${item.stars}★</span>
            </div>
            <div class="card__body">
              <h3>${escapeHtml(item.name)}</h3>
              <p class="text-xs text-muted mb-3">${escapeHtml(item.city)}, ${escapeHtml(item.country)}</p>
              <div class="flex items-center gap-1">
                ${window.starsHTML(item.rating)}
                <span class="text-xs text-muted ml-1">(${item.reviews} reviews)</span>
              </div>
            </div>
            <div class="card__footer">
              <span class="price"><span class="amount">$${item.price}</span><span class="per-night">/night</span></span>
              <a href="hotel.html?id=${escapeHtml(item.id)}" class="btn btn--primary btn--sm">View details</a>
            </div>
          `;
        } else {
          card.innerHTML = `
            <div class="card__media" style="height:160px; background:var(--color-bg-alt);">
              <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block;">
            </div>
            <div class="card__body p-4">
              <h3>${escapeHtml(item.name)}</h3>
              <p class="text-xs text-muted mb-3">${escapeHtml(item.description)}</p>
              <a href="search.html?destination=${encodeURIComponent(item.id)}" class="btn btn--outline btn--sm">Explore hotels</a>
            </div>
          `;
        }
        container.appendChild(card);
      });
    }

    const featured = window.BOOKNEST_DATA.featured || [];
    const cities = window.BOOKNEST_DATA.cities || [];
    if (featuredGrid) renderCardGrid("featured-grid", featured, "hotel");
    if (citiesGrid) renderCardGrid("cities-grid", cities, "city");
  }

  // ------------------------------------------------------------
  // Hotel detail page
  // ------------------------------------------------------------
  function initHotelDetail() {
    const hotelGallery = document.getElementById("hotel-gallery");
    const hotelPrice = document.getElementById("hotel-price");
    const hotelAmenities = document.getElementById("hotel-amenities");
    const roomsList = document.getElementById("rooms-list");
    const reviewsList = document.getElementById("reviews-list");

    const urlSearchParams = new URLSearchParams(window.location.search);
    const hotelId = urlSearchParams.get("id") || "grand-plaza-new-york";
    const hotel = (window.BOOKNEST_DATA.hotels || []).find((h) => h.id === hotelId) || (window.BOOKNEST_DATA.hotels || [])[0];
    if (!hotel) return;

    if (hotelGallery) {
      hotelGallery.innerHTML = "";
      const images = [
        hotel.image,
        "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80",
        "https://images.unsplash.com/photo-1551882644-ff7e0c82ed05?auto=format&fit=crop&w=600&q=80",
        "https://images.unsplash.com/photo-1502691876327-5b62120ef8ab?auto=format&fit=crop&w=600&q=80"
      ];
      images.forEach((src, i) => {
        const item = document.createElement("div");
        item.className = "gallery__item";
        item.innerHTML = `<img src="${escapeHtml(src)}" alt="${escapeHtml(hotel.name)} photo ${i + 1}" loading="${i === 0 ? 'eager' : 'lazy'}">`;
        item.addEventListener("click", () => openLightbox(src));
        hotelGallery.appendChild(item);
      });
    }

    if (hotelPrice) hotelPrice.innerHTML = `From $${hotel.price}<span class="text-sm font-normal text-muted">/night</span>`;

    if (hotelAmenities) {
      hotelAmenities.innerHTML = (hotel.amenities || []).map((a) => `<span class="chip">${escapeHtml(a)}</span>`).join("");
    }

    if (roomsList) {
      roomsList.innerHTML = "";
      (hotel.rooms || []).forEach((room) => {
        const el = document.createElement("div");
        el.className = `card p-4 ${!room.available ? "opacity-50" : ""}`;
        el.innerHTML = `
          <div class="flex justify-between items-start mb-2">
            <div>
              <div class="font-semibold text-primary">${escapeHtml(room.type)}</div>
              <div class="text-xs text-muted">${room.beds} bed${room.beds > 1 ? "s" : ""} · ${room.size}</div>
            </div>
            <div class="text-right">
              <div class="font-bold text-lg">$${room.price}/night</div>
            </div>
          </div>
          <div class="text-xs text-muted mb-3">${(room.amenities || []).slice(0, 4).join(" · ")}</div>
          ${room.available
            ? `<button class="btn btn--outline btn--full btn--sm select-room" data-room="${escapeHtml(room.id)}">Select room</button>`
            : `<span class="badge badge--error text-xs">Unavailable</span>`
          }
        `;
        roomsList.appendChild(el);
      });
      roomsList.querySelectorAll(".select-room").forEach((btn) => {
        btn.addEventListener("click", function () {
          const roomId = this.getAttribute("data-room");
          const room = hotel.rooms.find((r) => r.id === roomId);
          if (!room) return;
          const roomTotalEl = document.getElementById("breakdown-room");
          const totalEl = document.getElementById("breakdown-total");
          if (roomTotalEl) roomTotalEl.textContent = window.formatCurrency(room.price * 2);
          const tax = Math.round(room.price * 2 * 0.14);
          const fee = 15;
          const grand = room.price * 2 + tax + fee;
          if (totalEl) totalEl.textContent = window.formatCurrency(grand);
          const breakdownTax = document.getElementById("breakdown-tax");
          const breakdownFee = document.getElementById("breakdown-fee");
          if (breakdownTax) breakdownTax.textContent = window.formatCurrency(tax);
          if (breakdownFee) breakdownFee.textContent = window.formatCurrency(fee);
          roomsList.querySelectorAll(".select-room").forEach((b) => {
            b.classList.remove("btn--primary");
            b.classList.add("btn--outline");
          });
          this.classList.remove("btn--outline");
          this.classList.add("btn--primary");
          this.textContent = "Selected";
          showToast(`${room.type} selected`);
        });
      });
    }

    if (reviewsList) {
      reviewsList.innerHTML = "";
      (hotel.reviewsList || []).slice(0, 3).forEach((rv) => {
        const el = document.createElement("div");
        el.className = "card p-4";
        el.innerHTML = `
          <div class="flex justify-between items-start mb-2">
            <div class="font-semibold">${escapeHtml(rv.guestName || rv.full_name || "Guest")}</div>
            <div class="text-xs text-muted">${rv.date || rv.created_at}</div>
          </div>
          <div class="flex items-center gap-1 mb-2">${window.starsHTML(rv.rating)}</div>
          <p class="text-sm text-secondary leading-relaxed">${escapeHtml(rv.comment)}</p>
        `;
        reviewsList.appendChild(el);
      });
    }

    // Store hotel globally for booking form
    window.__currentHotel = hotel;
  }

  // ------------------------------------------------------------
  // Lightbox
  // ------------------------------------------------------------
  function initLightbox() {
    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightbox-img");
    const lightboxClose = document.getElementById("lightbox-close");
    const lightboxOpen = document.getElementById("lightbox-open");

    function openLightbox(src) {
      if (!lightbox || !lightboxImg) return;
      lightboxImg.src = src;
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }
    function closeLightbox() {
      if (!lightbox) return;
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }
    if (lightboxOpen && window.__currentHotel) {
      lightboxOpen.addEventListener("click", () => openLightbox(window.__currentHotel.image));
    }
    if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
    if (lightbox) {
      lightbox.addEventListener("click", (e) => {
        if (e.target === lightbox) closeLightbox();
      });
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeLightbox();
    });
  }

  // ------------------------------------------------------------
  // Booking form (hotel page sidebar)
  // ------------------------------------------------------------
  function initBookingForm() {
    const bookingForm = document.getElementById("booking-form");
    const bookBtn = document.getElementById("book-btn");
    const bookBtnText = document.getElementById("book-btn-text");
    const guestName = document.getElementById("guest-name");
    const guestEmail = document.getElementById("guest-email");

    if (!bookingForm) return;

    function validateBooking() {
      let valid = true;
      const nameEl = document.getElementById("guest-name");
      const emailEl = document.getElementById("guest-email");
      const nameErr = document.getElementById("guest-name-error");
      const emailErr = document.getElementById("guest-email-error");

      if (!nameEl.value.trim()) {
        nameEl.parentElement.classList.add("field--error");
        if (nameErr) nameErr.textContent = "Please enter your full name.";
        valid = false;
      } else {
        nameEl.parentElement.classList.remove("field--error");
        if (nameErr) nameErr.textContent = "";
      }
      const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRe.test(emailEl.value)) {
        emailEl.parentElement.classList.add("field--error");
        if (emailErr) emailErr.textContent = "Please enter a valid email address.";
        valid = false;
      } else {
        emailEl.parentElement.classList.remove("field--error");
        if (emailErr) emailErr.textContent = "";
      }
      bookBtn.disabled = !valid;
      return valid;
    }
    [guestName, guestEmail].forEach((el) => {
      if (el) el.addEventListener("input", validateBooking);
    });

    bookingForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!validateBooking()) return;

      const api = window.BookNestAPI;
      const hotel = window.__currentHotel;
      if (!hotel) return;

      const roomId = (hotel.rooms && hotel.rooms[0]) ? hotel.rooms[0].id : null;
      const price = hotel.price || 0;

      if (api && api.isConfigured()) {
        bookBtn.disabled = true;
        bookBtnText.textContent = "Processing...";
        try {
          const booking = await api.createBooking({
            hotelId: hotel.id,
            roomId: roomId,
            checkIn: document.getElementById("checkin-home") ? document.getElementById("checkin-home").value : "2026-09-15",
            checkOut: document.getElementById("checkout-home") ? document.getElementById("checkout-home").value : "2026-09-17",
            nights: 2,
            guests: 2,
            totalPrice: price * 2
          });
          showToast("Booking created successfully!");
          setTimeout(() => { window.location.href = "confirmation.html"; }, 800);
        } catch (err) {
          console.error(err);
          showToast("Booking failed. Please try again.", "error");
          bookBtn.disabled = false;
          bookBtnText.textContent = "Continue to payment";
        }
      } else {
        bookBtn.disabled = true;
        bookBtnText.textContent = "Processing...";
        setTimeout(() => {
          bookBtnText.textContent = "Continue to payment";
          bookBtn.disabled = false;
          showToast("Booking details saved. Proceeding to payment...");
          setTimeout(() => { window.location.href = "confirmation.html"; }, 800);
        }, 1200);
      }
    });
  }

  // ------------------------------------------------------------
  // Payment form (booking page)
  // ------------------------------------------------------------
  function initPaymentForm() {
    const paymentForm = document.getElementById("payment-form");
    const payBtn = document.getElementById("pay-btn");
    const payBtnText = document.getElementById("pay-btn-text");

    if (!paymentForm) return;

    const fields = ["card-name", "card-number", "card-expiry", "card-cvc"];
    function validatePayment() {
      let valid = true;
      fields.forEach((id) => {
        const el = document.getElementById(id);
        const err = document.getElementById(id + "-error");
        const group = el.closest(".form-group");
        if (!el.value.trim()) {
          group.classList.add("field--error");
          if (err) err.textContent = "This field is required.";
          valid = false;
        } else {
          group.classList.remove("field--error");
          if (err) err.textContent = "";
        }
      });
      const cardNum = document.getElementById("card-number").value.replace(/\s/g, "");
      if (cardNum.length < 13) {
        document.getElementById("card-number").parentElement.classList.add("field--error");
        const err = document.getElementById("card-number-error");
        if (err) err.textContent = "Please enter a valid card number.";
        valid = false;
      }
      payBtn.disabled = !valid;
      return valid;
    }
    fields.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("input", validatePayment);
    });
    const cardNumInput = document.getElementById("card-number");
    if (cardNumInput) {
      cardNumInput.addEventListener("input", (e) => {
        let v = e.target.value.replace(/\D/g, "").slice(0, 16);
        v = v.replace(/(\d{4})/g, "$1 ").trim();
        e.target.value = v;
      });
    }

    paymentForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!validatePayment()) return;

      const api = window.BookNestAPI;
      payBtn.disabled = true;
      payBtnText.textContent = "Processing payment...";

      if (api && api.isConfigured()) {
        try {
          // In a real app, you'd call a payment function here
          showToast("Payment successful! Your booking is confirmed.", "success");
          setTimeout(() => { window.location.href = "confirmation.html"; }, 800);
        } catch (err) {
          console.error(err);
          showToast("Payment failed. Please try again.", "error");
          payBtn.disabled = false;
          payBtnText.textContent = "Pay & confirm booking";
        }
      } else {
        setTimeout(() => {
          payBtnText.textContent = "Pay $585 & confirm booking";
          payBtn.disabled = false;
          showToast("Payment successful! Your booking is confirmed.", "success");
          setTimeout(() => { window.location.href = "confirmation.html"; }, 800);
        }, 1500);
      }
    });
  }

  // ------------------------------------------------------------
  // Auth forms
  // ------------------------------------------------------------
  function initAuthForms() {
    const loginForm = document.getElementById("login-form");
    if (loginForm) {
      const loginBtn = document.getElementById("login-btn");
      loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = document.getElementById("login-email").value;
        const password = document.getElementById("login-password").value;
        if (!email || !password) {
          showToast("Please enter email and password.", "error");
          return;
        }
        const api = window.BookNestAPI;
        loginBtn.disabled = true;
        const orig = loginBtn.textContent;
        loginBtn.textContent = "Signing in...";

        if (api && api.isConfigured()) {
          try {
            await api.signIn(email, password);
            showToast("Welcome back!");
            window.location.href = "index.html";
          } catch (err) {
            console.error(err);
            showToast("Sign in failed. Check your credentials.", "error");
            loginBtn.disabled = false;
            loginBtn.textContent = orig;
          }
        } else {
          setTimeout(() => {
            loginBtn.disabled = false;
            loginBtn.textContent = orig;
            window.BOOKNEST_DATA.session.user = { name: "Jane Doe", email };
            window.BOOKNEST_DATA.session.token = "mock-token-" + Date.now();
            showToast("Welcome back, Jane!");
            window.location.href = "index.html";
          }, 1000);
        }
      });
    }

    const signupForm = document.getElementById("signup-form");
    if (signupForm) {
      const signupBtn = document.getElementById("signup-btn");
      signupForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fullName = document.getElementById("signup-fullname").value;
        const email = document.getElementById("signup-email").value;
        const password = document.getElementById("signup-password").value;
        const confirm = document.getElementById("signup-confirm").value;
        if (!fullName || !email || !password) {
          showToast("Please fill in all required fields.", "error");
          return;
        }
        if (password !== confirm) {
          showToast("Passwords do not match.", "error");
          return;
        }
        if (password.length < 8) {
          showToast("Password must be at least 8 characters.", "error");
          return;
        }
        const api = window.BookNestAPI;
        signupBtn.disabled = true;
        const orig = signupBtn.textContent;
        signupBtn.textContent = "Creating account...";

        if (api && api.isConfigured()) {
          try {
            await api.signUp(email, password, fullName);
            showToast("Account created successfully!");
            window.location.href = "index.html";
          } catch (err) {
            console.error(err);
            showToast("Signup failed. Please try again.", "error");
            signupBtn.disabled = false;
            signupBtn.textContent = orig;
          }
        } else {
          setTimeout(() => {
            signupBtn.disabled = false;
            signupBtn.textContent = orig;
            window.BOOKNEST_DATA.session.user = { name: fullName, email };
            window.BOOKNEST_DATA.session.token = "mock-token-" + Date.now();
            showToast("Account created successfully!");
            window.location.href = "index.html";
          }, 1000);
        }
      });
    }
  }

  // ------------------------------------------------------------
  // Bookings page
  // ------------------------------------------------------------
  function initBookingsPage() {
    const upcomingList = document.getElementById("upcoming-list");
    const pastList = document.getElementById("past-list");
    const emptyUpcoming = document.getElementById("empty-upcoming");
    const emptyPast = document.getElementById("empty-past");
    const tabBtns = document.querySelectorAll(".tab-btn[data-tab]");
    const tabUpcoming = document.getElementById("tab-upcoming");
    const tabPast = document.getElementById("tab-past");
    const api = window.BookNestAPI;

    async function renderBookings() {
      if (!upcomingList || !pastList) return;
      upcomingList.innerHTML = "";
      pastList.innerHTML = "";

      let bookings = window.BOOKNEST_DATA.bookings || [];

      if (api && api.isConfigured()) {
        try {
          bookings = await api.fetchUserBookings() || [];
        } catch (err) {
          console.error("Failed to fetch bookings:", err);
        }
      }

      const upcoming = bookings.filter((b) => b.status === "confirmed");
      const past = bookings.filter((b) => b.status === "completed");

      upcoming.forEach((b) => upcomingList.appendChild(bookingCard(b)));
      past.forEach((b) => pastList.appendChild(bookingCard(b, true)));

      if (emptyUpcoming) emptyUpcoming.classList.toggle("hidden", upcoming.length > 0);
      if (emptyPast) emptyPast.classList.toggle("hidden", past.length > 0);
    }

    function bookingCard(b, past = false) {
      const card = document.createElement("div");
      card.className = "card p-4";
      const cancelBtn = b.cancelable && !past
        ? `<button class="btn btn--danger btn--sm cancel-booking" data-id="${escapeHtml(b.id)}">Cancel booking</button>`
        : "";
      card.innerHTML = `
        <div class="flex justify-between items-start mb-3">
          <div class="flex-1">
            <div class="font-semibold text-primary">${escapeHtml(b.hotelName)}</div>
            <div class="text-xs text-muted">${b.hotelCity}</div>
          </div>
          <div class="text-right">
            <div class="font-bold">${window.formatCurrency(b.total)}</div>
            <div class="text-xs text-muted">${b.status}</div>
          </div>
        </div>
        <div class="grid grid--2 gap-3 text-sm mb-3">
          <div><span class="text-xs text-muted block">Check-in</span>${b.checkin}</div>
          <div><span class="text-xs text-muted block">Check-out</span>${b.checkout}</div>
          <div><span class="text-xs text-muted block">Guests</span>${b.guests}</div>
          <div><span class="text-xs text-muted block">Rooms</span>1</div>
        </div>
        <div class="flex justify-between items-center">
          <div class="flex items-center gap-2">
            <img src="${escapeHtml(b.hotelImage)}" alt="${escapeHtml(b.hotelName)}" class="w-10 h-10 rounded-lg object-cover">
            <span class="text-sm text-muted hidden sm:block">${escapeHtml(b.roomType)}</span>
          </div>
          ${cancelBtn}
        </div>
      `;
      return card;
    }

    renderBookings();

    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        tabBtns.forEach((b) => b.setAttribute("aria-selected", "false"));
        btn.setAttribute("aria-selected", "true");
        if (tabUpcoming) tabUpcoming.classList.add("hidden");
        if (tabPast) tabPast.classList.add("hidden");
        const target = document.getElementById("tab-" + btn.getAttribute("data-tab"));
        if (target) target.classList.remove("hidden");
      });
    });
  }

  // ------------------------------------------------------------
  // Cancel booking modal
  // ------------------------------------------------------------
  function initCancelModal() {
    const cancelModalBackdrop = document.getElementById("cancel-modal-backdrop");
    const cancelModalClose = document.getElementById("cancel-modal-close");
    const cancelModalNo = document.getElementById("cancel-modal-no");
    const cancelModalYes = document.getElementById("cancel-modal-yes");
    const api = window.BookNestAPI;
    let bookingToCancel = null;

    function openCancelModal(id) {
      bookingToCancel = id;
      if (cancelModalBackdrop) {
        cancelModalBackdrop.classList.add("is-open");
        cancelModalBackdrop.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
      }
    }
    function closeCancelModal() {
      bookingToCancel = null;
      if (cancelModalBackdrop) {
        cancelModalBackdrop.classList.remove("is-open");
        cancelModalBackdrop.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
      }
    }
    if (cancelModalClose) cancelModalClose.addEventListener("click", closeCancelModal);
    if (cancelModalNo) cancelModalNo.addEventListener("click", closeCancelModal);
    if (cancelModalBackdrop) {
      cancelModalBackdrop.addEventListener("click", (e) => {
        if (e.target === cancelModalBackdrop) closeCancelModal();
      });
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeCancelModal();
    });

    document.addEventListener("click", async (e) => {
      const btn = e.target.closest(".cancel-booking");
      if (btn) {
        e.preventDefault();
        openCancelModal(btn.getAttribute("data-id"));
      }
    });

    if (cancelModalYes) {
      cancelModalYes.addEventListener("click", async () => {
        if (!bookingToCancel) return;
        if (api && api.isConfigured()) {
          try {
            await api.cancelBooking(bookingToCancel);
            showToast("Booking cancelled successfully.");
          } catch (err) {
            console.error(err);
            showToast("Cancellation failed.", "error");
          }
        } else {
          const bookings = window.BOOKNEST_DATA.bookings;
          window.BOOKNEST_DATA.bookings = bookings.filter((b) => b.id !== bookingToCancel);
          showToast("Booking cancelled successfully.");
        }
        closeCancelModal();
        // Re-render bookings page
        const upcomingList = document.getElementById("upcoming-list");
        if (upcomingList) {
          // Trigger re-render by re-running initBookingsPage
          initBookingsPage();
        }
      });
    }
  }

  // ------------------------------------------------------------
  // Confirmation page
  // ------------------------------------------------------------
  function initConfirmationPage() {
    const confEls = {
      "conf-hotel": window.__currentHotel ? window.__currentHotel.name : "",
      "conf-reference": "BK-2026-" + Math.floor(1000 + Math.random() * 9000),
      "conf-checkin": "Sep 15, 2026 · 3:00 PM",
      "conf-checkout": "Sep 17, 2026 · 11:00 AM",
      "conf-guests": "2 guests",
      "conf-rooms": "1 room",
      "conf-room-type": window.__currentHotel && window.__currentHotel.rooms ? window.__currentHotel.rooms[0].type : "Deluxe King Room",
      "conf-room-desc": "King bed · City view · Free Wi‑Fi",
      "conf-room-total": "$498",
      "conf-tax": "$72",
      "conf-fee": "$15",
      "conf-total": "$585"
    };
    Object.entries(confEls).forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    });

    const confViewInvoice = document.getElementById("conf-view-invoice");
    const confViewBooking = document.getElementById("conf-view-booking");
    if (confViewInvoice) {
      confViewInvoice.addEventListener("click", () => {
        showToast("Invoice downloaded (PDF).");
      });
    }
    if (confViewBooking) {
      confViewBooking.addEventListener("click", () => {
        window.location.href = "bookings.html";
      });
    }
  }

  // ------------------------------------------------------------
  // Escape helper
  // ------------------------------------------------------------
  function escapeHtml(text) {
    if (!text) return "";
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  // ------------------------------------------------------------
  // Start
  // ------------------------------------------------------------
  initApp();

})();
