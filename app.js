(function () {
  const data = window.RESIDENCY_DATA;
  if (!data) return;

  try {
    const rawAdmin = localStorage.getItem("sudhara_residency_admin_v1");
    if (rawAdmin) {
      const saved = JSON.parse(rawAdmin);
      if (saved.brand) Object.assign(data.brand, saved.brand);
      if (Array.isArray(saved.rooms) && saved.rooms.length === data.rooms.length) {
        data.rooms = data.rooms.map((room, index) => ({ ...room, ...saved.rooms[index] }));
      }
    }
  } catch {
    // Ignore malformed admin overrides
  }

  const elements = {
    navBrandName: document.getElementById("nav-brand-name"),
    headerWhatsapp: document.getElementById("header-whatsapp"),
    diningHallWhatsapp: document.getElementById("dining-hall-whatsapp"),
    heroBrandName: document.getElementById("hero-brand-name"),
    heroTagline: document.getElementById("hero-tagline"),
    heroSubtitle: document.getElementById("hero-subtitle"),
    metaCheckIn: document.getElementById("meta-checkin"),
    metaCheckOut: document.getElementById("meta-checkout"),
    contactAddress: document.getElementById("contact-address"),
    contactPhone: document.getElementById("contact-phone"),
    contactPhone2: document.getElementById("contact-phone-2"),
    contactEmail: document.getElementById("contact-email"),
    footerBrand: document.getElementById("footer-brand"),
    highlightsGrid: document.getElementById("highlights-grid"),
    roomsGrid: document.getElementById("rooms-grid"),
    filterButtons: document.querySelectorAll(".filter-btn"),
    inquiryForm: document.getElementById("inquiry-form"),
    inquiryStatus: document.getElementById("inquiry-status")
  };

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => {
      const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      };
      return entities[character];
    });
  }

  function applyBrand(nameOverride) {
    const brandName = nameOverride || data.brand.name;
    if (elements.navBrandName) elements.navBrandName.textContent = brandName;
    if (elements.headerWhatsapp) {
      const message =
        `Hello, I am enquiring with ${brandName}, Thirukkadaiyur, about room bookings, ` +
        "event arrangements, and the dining hall. Please share availability and details.";
      elements.headerWhatsapp.href = `https://wa.me/${data.brand.whatsapp}?text=${encodeURIComponent(message)}`;
    }
    if (elements.diningHallWhatsapp) {
      const message =
        `Hello ${brandName}, I would like to enquire about booking the Dining Hall for up to 16 members. ` +
        "Please share availability and food-order details.";
      elements.diningHallWhatsapp.href = `https://wa.me/${data.brand.whatsapp}?text=${encodeURIComponent(message)}`;
    }
    if (elements.heroBrandName && !document.location.pathname.endsWith("contact.html")) {
      const residencyStart = brandName.toLowerCase().lastIndexOf("residency");
      if (residencyStart < 0) {
        elements.heroBrandName.textContent = brandName;
      } else {
        const residencyEnd = residencyStart + "residency".length;
        const highlightedResidency = document.createElement("span");
        highlightedResidency.className = "hero-brand-highlight";
        highlightedResidency.textContent = brandName.slice(residencyStart, residencyEnd);
        elements.heroBrandName.textContent = "";
        elements.heroBrandName.appendChild(document.createTextNode(brandName.slice(0, residencyStart)));
        elements.heroBrandName.appendChild(highlightedResidency);
        elements.heroBrandName.appendChild(document.createTextNode(brandName.slice(residencyEnd)));
      }
    }
    if (elements.heroTagline && !document.location.pathname.endsWith("contact.html")) {
      elements.heroTagline.textContent = data.brand.tagline;
    }
    if (elements.heroSubtitle && !document.location.pathname.endsWith("contact.html")) {
      elements.heroSubtitle.textContent = data.brand.subtitle;
    }
    if (elements.metaCheckIn) elements.metaCheckIn.textContent = data.brand.checkIn;
    if (elements.metaCheckOut) elements.metaCheckOut.textContent = data.brand.checkOut;
    if (elements.contactAddress) elements.contactAddress.textContent = data.brand.address;
    if (elements.contactPhone) {
      elements.contactPhone.textContent = data.brand.phone;
      elements.contactPhone.href = `tel:${data.brand.phone.replace(/\s+/g, "")}`;
    }
    if (elements.contactPhone2 && data.brand.secondaryPhone) {
      elements.contactPhone2.textContent = data.brand.secondaryPhone;
      elements.contactPhone2.href = `tel:${data.brand.secondaryPhone.replace(/\s+/g, "")}`;
    }
    if (elements.contactEmail) elements.contactEmail.textContent = data.brand.email;
    if (elements.footerBrand) elements.footerBrand.textContent = `© 2026 ${brandName}`;
  }

  function renderHighlights() {
    if (!elements.highlightsGrid) return;
    const icons = {
      location: `<img class="highlight-location-image" src="location-pin.png" alt="Location" />`,
      car: `<img class="highlight-parking-image" src="parking-car.png" alt="Car parking" />`,
      dining: `<img class="highlight-dining-image" src="dining-hall.png" alt="Dining Hall" />`,
      events: `<img class="highlight-events-image" src="events-arrangement.png" alt="A to Z events arrangement" />`,
      wifi: `<img class="highlight-wifi-image" src="free-wifi.png" alt="Free Wi-Fi" />`,
      bed: `<img class="highlight-drivers-room-image" src="drivers-room.png" alt="Drivers rooms" />`,
      handshake: `<img class="highlight-friendly-service-image" src="friendly-service.png" alt="Friendly service" />`,
      "bed-clean": `<img class="highlight-clean-room-image" src="clean-room.png" alt="Neat and clean rooms" />`,
      cctv: `<img class="highlight-cctv-image" src="cctv-camera.png" alt="CCTV surveillance" />`
    };
    elements.highlightsGrid.innerHTML = data.highlights
      .map(
        (item) => `
        <article class="highlight-card">
          <div class="highlight-icon">${icons[item.icon] || ""}</div>
          <h3>${escapeHtml(item.title)}${item.accentTitle ? `<span>${escapeHtml(item.accentTitle)}</span>` : ""}</h3>
        </article>
      `
      )
      .join("");
  }

  function renderRooms(filterCategory) {
    if (!elements.roomsGrid) return;
    const visibleRooms = data.rooms.filter((room) => {
      const roomNumber = Number(room.number);
      const isPublishedRoom = roomNumber <= 105 || roomNumber > 116;
      const featuredOnly = elements.roomsGrid.dataset.featuredOnly === "true";
      return isPublishedRoom && (!featuredOnly || roomNumber === 101);
    });
    const filtered =
      filterCategory === "All"
        ? visibleRooms
        : visibleRooms.filter((room) => room.category === filterCategory);

    elements.roomsGrid.innerHTML = filtered
      .map((room) => {
        const isSold = room.status === "Sold";
        const availableRoomCount = Number(room.availableRooms) || 0;
        const statusClass =
          isSold
            ? "status-sold"
            : availableRoomCount > 0 || room.status === "Available"
            ? "status-available"
            : "";
        const statusText = isSold
          ? "Sold Out"
          : availableRoomCount > 0
          ? `${availableRoomCount} Room${availableRoomCount === 1 ? "" : "s"} Available${
              room.availableAcRooms !== undefined && room.availableNonAcRooms !== undefined
                ? ` (${room.availableAcRooms} A/C, ${room.availableNonAcRooms} Non A/C)`
                : ""
            }`
          : room.status;
        const bookingValue =
          room.number === "101" ||
          room.number === "103" ||
          room.number === "104" ||
          room.number === "105"
            ? room.name
            : `${room.name} (${room.capacity})`;
        const detailHref = `room-details.html?room=${encodeURIComponent(room.number)}`;

        return `
        <article class="room-card ${isSold ? "room-card-sold" : ""}">
          <a class="room-card-details-link" href="${escapeHtml(detailHref)}" aria-label="View details for ${escapeHtml(room.name)}"></a>
          ${room.image ? `<img class="room-card-image" src="${escapeHtml(room.image)}" alt="${escapeHtml(room.name)}" />` : ""}
          <div class="room-top">
            <span class="room-num">${escapeHtml(room.name)}</span>
            <span class="room-cat">${escapeHtml(room.category)}</span>
          </div>
          <p class="room-meta">${escapeHtml(room.capacity)} • ${escapeHtml(room.bed)}</p>
          <ul class="room-features">
            ${room.features.map((feature) => `<li>${escapeHtml(feature)}</li>`).join("")}
          </ul>
          <div class="room-footer">
            <span>${escapeHtml(room.tariff)}</span>
            <span class="room-status-pill ${statusClass}">${escapeHtml(statusText)}</span>
          </div>
          <div class="room-actions">
            <a class="room-btn room-btn-details" href="${escapeHtml(detailHref)}">View Details</a>
            <button type="button" class="room-btn room-btn-book" data-room="${escapeHtml(bookingValue)}" ${isSold ? "disabled" : ""}>
              ${isSold ? "Sold Out" : "Book Now"}
            </button>
          </div>
        </article>
      `;
      })
      .join("");
  }

  if (elements.roomsGrid) {
    elements.roomsGrid.addEventListener("click", (event) => {
      const bookBtn = event.target.closest(".room-btn-book");
      if (!bookBtn) return;

      const selectedRoom = bookBtn.dataset.room;
      const roomSelect = document.querySelector(".inq-room-type");
      if (roomSelect) {
        let option = Array.from(roomSelect.options).find((opt) => opt.value === selectedRoom);
        if (!option) {
          option = new Option(selectedRoom, selectedRoom);
          roomSelect.add(option, 0);
        }
        roomSelect.value = selectedRoom;
        roomSelect.querySelector('option[value=""]')?.remove();
      }

      const contactSection = document.getElementById("contact");
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: "smooth" });
      } else {
        window.location.href = `index.html?room=${encodeURIComponent(selectedRoom)}#booking`;
      }
      const nameInput = document.getElementById("inq-name");
      if (nameInput) {
        setTimeout(() => nameInput.focus(), 350);
      }
    });
  }

  let activeFilter = "All";
  elements.filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      elements.filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.dataset.filter;
      renderRooms(activeFilter);
    });
  });

  if (elements.inquiryForm) {
    const checkInInput = document.getElementById("inq-checkin");
    const checkOutInput = document.getElementById("inq-checkout");
    const roomSelections = document.getElementById("room-selections");
    const addRoomButton = document.getElementById("add-room");

    const roomOptions = `
      <option value="" disabled selected>Select Room Variant</option>
      <option value="Deluxe Double Room" data-price="1300">Deluxe Double Room (₹1,300; 7 A/C, 2 Non A/C)</option>
      <option value="Deluxe Triple Room" data-price="0">Deluxe Triple Room (Amount on Request)</option>
      <option value="Family Room" data-price="0">Family Room (Amount on Request)</option>
      <option value="Super Family Room" data-price="0">Super Family Room (Amount on Request)</option>`;
    const acOptions = `
      <option value="A/C Room">A/C Room</option>
      <option value="Non A/C Room">Non A/C Room</option>`;
    const bookingTotalAmount = document.getElementById("booking-total-amount");

    function updateBookingTotal() {
      if (!roomSelections || !bookingTotalAmount) return;
      let roomTotal = 0;
      let hasUnknownAmount = false;

      roomSelections.querySelectorAll(".inq-room-type").forEach((select) => {
        if (!select.value) return;
        const price = Number(select.selectedOptions[0]?.dataset.price || 0);
        if (price > 0) roomTotal += price;
        else hasUnknownAmount = true;
      });

      if (document.getElementById("inq-driver")?.checked) roomTotal += 200;
      if (document.getElementById("inq-extra-matters")?.checked) roomTotal += 200;

      const formattedTotal = `₹${roomTotal.toLocaleString("en-IN")}`;
      bookingTotalAmount.textContent = hasUnknownAmount
        ? `${formattedTotal} + Amount on Request`
        : formattedTotal;
    }

    if (roomSelections && addRoomButton) {
      addRoomButton.addEventListener("click", () => {
        const roomNumber = roomSelections.querySelectorAll(".room-selection-row").length + 1;
        const row = document.createElement("div");
        row.className = "room-selection-row";
        row.innerHTML = `
          <select class="inq-room-type" aria-label="Room ${roomNumber} selection">${roomOptions}</select>
          <select class="inq-ac-type" aria-label="Room ${roomNumber} A/C option">${acOptions}</select>
          <button type="button" class="remove-room-btn" aria-label="Remove room ${roomNumber}">−</button>`;
        roomSelections.appendChild(row);
        updateBookingTotal();
      });

      roomSelections.addEventListener("click", (event) => {
        const removeButton = event.target.closest(".remove-room-btn");
        if (removeButton) {
          removeButton.closest(".room-selection-row").remove();
          updateBookingTotal();
        }
      });

      roomSelections.addEventListener("change", (event) => {
        const roomSelect = event.target.closest(".inq-room-type");
        if (roomSelect && roomSelect.value) {
          roomSelect.querySelector('option[value=""]')?.remove();
        }
        updateBookingTotal();
      });
    }

    document.getElementById("inq-driver")?.addEventListener("change", updateBookingTotal);
    document.getElementById("inq-extra-matters")?.addEventListener("change", updateBookingTotal);
    updateBookingTotal();

    if (checkInInput && checkOutInput) {
      const now = new Date();
      const today = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0")
      ].join("-");
      checkInInput.min = today;
      checkOutInput.min = today;

      checkInInput.addEventListener("change", () => {
        if (checkInInput.value) {
          checkOutInput.min = checkInInput.value;
          if (checkOutInput.value && checkOutInput.value < checkInInput.value) {
            checkOutInput.value = "";
          }
        }
      });
    }

    const requestedRoom = new URLSearchParams(window.location.search).get("room");
    const requestedRoomSelect = roomSelections?.querySelector(".inq-room-type");
    if (
      requestedRoom &&
      requestedRoomSelect &&
      Array.from(requestedRoomSelect.options).some((option) => option.value === requestedRoom)
    ) {
      requestedRoomSelect.value = requestedRoom;
      requestedRoomSelect.querySelector('option[value=""]')?.remove();
      updateBookingTotal();
    }

    elements.inquiryForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = document.getElementById("inq-name").value.trim();
      const phone = document.getElementById("inq-phone").value.trim();
      const selectedRooms = Array.from(document.querySelectorAll(".room-selection-row")).map((row) => ({
        room: row.querySelector(".inq-room-type").value,
        type: row.querySelector(".inq-ac-type").value
      }));
      const checkIn = checkInInput?.value || "To be confirmed";
      const checkOut = checkOutInput?.value || "To be confirmed";
      const needsDriver = document.getElementById("inq-driver").checked;
      const needsExtraMatters = document.getElementById("inq-extra-matters")?.checked || false;
      const notes = document.getElementById("inq-notes").value.trim() || "None";
      const bookingTotalText =
        document.getElementById("booking-total")?.textContent?.replace(/\s+/g, " ").trim() ||
        "To be confirmed";

      const lines = [
        `*${data.brand.name} — Room Booking Inquiry*`,
        ...selectedRooms.map((selection, index) =>
          `Room ${index + 1}: ${selection.room} — ${selection.type}`
        ),
        `Check-in Date: ${checkIn}`,
        `Check-out Date: ${checkOut}`,
        `Guest Name: ${name}`,
        `Phone: ${phone}`,
        `Drivers Room (₹200): ${needsDriver ? "Yes" : "No"}`,
        `Extra Single Bed (₹200): ${needsExtraMatters ? "Yes" : "No"}`,
        `${bookingTotalText}`,
        `Notes: ${notes}`
      ];

      const whatsappUrl = `https://wa.me/${data.brand.whatsapp}?text=${encodeURIComponent(
        lines.join("\n")
      )}`;
      const whatsappWindow = window.open(whatsappUrl, "_blank");
      elements.inquiryForm.reset();
      if (elements.inquiryStatus) {
        elements.inquiryStatus.textContent = "Your inquiry was submitted. ";
        if (!whatsappWindow) {
          const link = document.createElement("a");
          link.href = whatsappUrl;
          link.target = "_blank";
          link.rel = "noopener";
          link.textContent = "Open WhatsApp";
          elements.inquiryStatus.appendChild(link);
        } else {
          elements.inquiryStatus.append("WhatsApp opened with your details. Review and send them there.");
        }
      }
    });
  }

  applyBrand();
  renderHighlights();
  renderRooms(activeFilter);
})();
