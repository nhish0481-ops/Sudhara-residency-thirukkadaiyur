(function () {
  const data = window.RESIDENCY_DATA;
  if (!data) return;

  try {
    const rawAdmin = localStorage.getItem("sudhara_residency_admin_v1");
    if (rawAdmin) {
      const saved = JSON.parse(rawAdmin);
      if (saved.brand) Object.assign(data.brand, saved.brand);
      if (Array.isArray(saved.rooms) && saved.rooms.length === data.rooms.length) {
        data.rooms = saved.rooms;
      }
    }
  } catch {
    // Ignore malformed admin overrides
  }

  const elements = {
    navBrandName: document.getElementById("nav-brand-name"),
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
      return roomNumber < 103 || roomNumber > 116;
    });
    const filtered =
      filterCategory === "All"
        ? visibleRooms
        : visibleRooms.filter((room) => room.category === filterCategory);

    elements.roomsGrid.innerHTML = filtered
      .map((room) => {
        const isSold = room.status === "Sold";
        const statusClass =
          room.status === "Available"
            ? "status-available"
            : isSold
            ? "status-sold"
            : "";
        const bookingValue =
          room.number === "101" || room.number === "102"
            ? room.name
            : `${room.name} (${room.capacity})`;

        return `
        <article class="room-card ${isSold ? "room-card-sold" : ""}">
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
            <span class="room-status-pill ${statusClass}">${escapeHtml(room.status)}</span>
          </div>
          <div class="room-actions">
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
      const roomSelect = document.getElementById("inq-room-type");
      if (roomSelect) {
        let option = Array.from(roomSelect.options).find((opt) => opt.value === selectedRoom);
        if (!option) {
          option = new Option(selectedRoom, selectedRoom);
          roomSelect.add(option, 0);
        }
        roomSelect.value = selectedRoom;
      }

      const contactSection = document.getElementById("contact");
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: "smooth" });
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

    elements.inquiryForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = document.getElementById("inq-name").value.trim();
      const phone = document.getElementById("inq-phone").value.trim();
      const roomType = document.getElementById("inq-room-type").value;
      const acType = document.getElementById("inq-ac-type").value;
      const checkIn = checkInInput?.value || "To be confirmed";
      const checkOut = checkOutInput?.value || "To be confirmed";
      const needsDriver = document.getElementById("inq-driver").checked;
      const notes = document.getElementById("inq-notes").value.trim() || "None";

      const lines = [
        `*${data.brand.name} — Room Booking Inquiry*`,
        `Room: ${roomType}`,
        `Type: ${acType}`,
        `Check-in Date: ${checkIn}`,
        `Check-out Date: ${checkOut}`,
        `Guest Name: ${name}`,
        `Phone: ${phone}`,
        `Drivers Room (₹200): ${needsDriver ? "Yes" : "No"}`,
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
