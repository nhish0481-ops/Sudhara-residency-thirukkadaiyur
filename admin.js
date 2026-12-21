(function () {
  const baseData = window.RESIDENCY_DATA;
  if (!baseData) return;

  const ADMIN_STORAGE_KEY = "sudhara_residency_admin_v1";
  const DEFAULT_PIN = "784544";
  const lockBox = document.getElementById("admin-lock");
  const dashboard = document.getElementById("admin-dashboard");
  const loginForm = document.getElementById("admin-login-form");
  const loginError = document.getElementById("admin-login-error");
  const brandForm = document.getElementById("admin-brand-form");
  const brandSaveStatus = document.getElementById("brand-save-status");
  const roomsBody = document.getElementById("admin-rooms-body");
  const saveAllRoomsBtn = document.getElementById("save-all-rooms-btn");
  const roomsSaveStatus = document.getElementById("rooms-save-status");
  const downloadDataBtn = document.getElementById("download-data-btn");
  const resetAdminBtn = document.getElementById("reset-admin-btn");
  const lockAdminBtn = document.getElementById("lock-admin-btn");

  function cloneData(data) {
    return JSON.parse(JSON.stringify(data));
  }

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

  function getMergedData() {
    const clone = cloneData(baseData);
    try {
      const raw = localStorage.getItem(ADMIN_STORAGE_KEY);
      if (!raw) return clone;
      const saved = JSON.parse(raw);
      if (saved.brand) Object.assign(clone.brand, saved.brand);
      if (Array.isArray(saved.rooms) && saved.rooms.length === clone.rooms.length) {
        clone.rooms = clone.rooms.map((room, index) => ({ ...room, ...saved.rooms[index] }));
      }
    } catch (error) {
      console.error("Saved admin settings could not be read.", error);
    }
    return clone;
  }

  let workingData = getMergedData();

  function persistWorkingData() {
    localStorage.setItem(
      ADMIN_STORAGE_KEY,
      JSON.stringify({
        brand: workingData.brand,
        rooms: workingData.rooms
      })
    );
  }

  function populateBrandForm() {
    document.getElementById("adm-name").value = workingData.brand.name || "";
    document.getElementById("adm-tamil").value = workingData.brand.tamilName || "";
    document.getElementById("adm-tagline").value = workingData.brand.tagline || "";
    document.getElementById("adm-address").value = workingData.brand.address || "";
    document.getElementById("adm-phone").value = workingData.brand.phone || "";
    document.getElementById("adm-phone2").value = workingData.brand.secondaryPhone || "";
    document.getElementById("adm-whatsapp").value = workingData.brand.whatsapp || "";
    document.getElementById("adm-email").value = workingData.brand.email || "";
    document.getElementById("adm-checkin").value = workingData.brand.checkIn || "";
    document.getElementById("adm-checkout").value = workingData.brand.checkOut || "";
  }

  function renderRoomsTable() {
    roomsBody.innerHTML = workingData.rooms
      .map((room, index) => {
        const roomNumber = Number(room.number);
        if (roomNumber >= 106 && roomNumber <= 116) return "";
        return `
        <tr data-index="${index}">
          <td><input type="text" class="adm-room-name" value="${escapeHtml(room.name)}" maxlength="80" /></td>
          <td>
            <select class="adm-category">
              <option value="Standard Room" ${room.category === "Standard Room" ? "selected" : ""}>Standard Room</option>
              <option value="Deluxe Room" ${room.category === "Deluxe Room" ? "selected" : ""}>Deluxe Room</option>
              <option value="Family Suite" ${room.category === "Family Suite" ? "selected" : ""}>Family Suite</option>
            </select>
          </td>
          <td><input type="text" class="adm-capacity" value="${escapeHtml(room.capacity)}" /></td>
          <td><input type="text" class="adm-bed" value="${escapeHtml(room.bed)}" /></td>
          <td><input type="text" class="adm-tariff" value="${escapeHtml(room.tariff)}" /></td>
          <td>
            <select class="adm-status">
              <option value="Available" ${room.status === "Available" ? "selected" : ""}>Available</option>
              <option value="Sold" ${room.status === "Sold" ? "selected" : ""}>Sold</option>
              <option value="Occupied" ${room.status === "Occupied" ? "selected" : ""}>Occupied</option>
              <option value="Maintenance" ${room.status === "Maintenance" ? "selected" : ""}>Maintenance</option>
              <option value="Ready for Details" ${room.status === "Ready for Details" ? "selected" : ""}>Ready for Details</option>
            </select>
          </td>
        </tr>
      `;
      })
      .join("");
  }

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const enteredPin = document.getElementById("admin-pin").value.trim();
    if (enteredPin === DEFAULT_PIN) {
      loginError.textContent = "";
      lockBox.hidden = true;
      dashboard.hidden = false;
      loginForm.reset();
      populateBrandForm();
      renderRoomsTable();
    } else {
      loginError.textContent = "Incorrect admin PIN.";
    }
  });

  brandForm.addEventListener("submit", (event) => {
    event.preventDefault();
    workingData.brand.name = document.getElementById("adm-name").value.trim();
    workingData.brand.tamilName = document.getElementById("adm-tamil").value.trim();
    workingData.brand.tagline = document.getElementById("adm-tagline").value.trim();
    workingData.brand.address = document.getElementById("adm-address").value.trim();
    workingData.brand.phone = document.getElementById("adm-phone").value.trim();
    workingData.brand.secondaryPhone = document.getElementById("adm-phone2").value.trim();
    workingData.brand.whatsapp = document.getElementById("adm-whatsapp").value.trim();
    workingData.brand.email = document.getElementById("adm-email").value.trim();
    workingData.brand.checkIn = document.getElementById("adm-checkin").value.trim();
    workingData.brand.checkOut = document.getElementById("adm-checkout").value.trim();
    try {
      persistWorkingData();
      brandSaveStatus.textContent = "Residency details saved in this browser.";
    } catch (error) {
      console.error("Admin settings could not be saved in this browser.", error);
      brandSaveStatus.textContent = "Could not save residency details in this browser.";
    }
  });

  saveAllRoomsBtn.addEventListener("click", () => {
    const rows = roomsBody.querySelectorAll("tr");
    const emptyNameInput = Array.from(rows)
      .map((row) => row.querySelector(".adm-room-name"))
      .find((input) => !input.value.trim());
    if (emptyNameInput) {
      roomsSaveStatus.textContent = "Room names cannot be empty.";
      emptyNameInput.focus();
      return;
    }

    rows.forEach((row) => {
      const idx = Number(row.dataset.index);
      const room = workingData.rooms[idx];
      if (!room) return;
      room.name = row.querySelector(".adm-room-name").value.trim();
      room.category = row.querySelector(".adm-category").value;
      room.capacity = row.querySelector(".adm-capacity").value.trim();
      room.bed = row.querySelector(".adm-bed").value.trim();
      room.tariff = row.querySelector(".adm-tariff").value.trim();
      room.status = row.querySelector(".adm-status").value;
    });
    try {
      persistWorkingData();
      roomsSaveStatus.textContent = "All rooms saved in this browser.";
    } catch (error) {
      console.error("Room settings could not be saved in this browser.", error);
      roomsSaveStatus.textContent = "Could not save room details in this browser.";
    }
  });

  downloadDataBtn.addEventListener("click", () => {
    const fileContent = `window.RESIDENCY_DATA = ${JSON.stringify(workingData, null, 2)};\n`;
    const blob = new Blob([fileContent], { type: "application/javascript" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "data.js";
    link.click();
    URL.revokeObjectURL(url);
  });

  resetAdminBtn.addEventListener("click", () => {
    try {
      localStorage.removeItem(ADMIN_STORAGE_KEY);
      workingData = getMergedData();
      populateBrandForm();
      renderRoomsTable();
      brandSaveStatus.textContent = "";
      roomsSaveStatus.textContent = "Reset to bundled default data.";
    } catch (error) {
      console.error("Admin settings could not be reset.", error);
      roomsSaveStatus.textContent = "Could not reset admin settings in this browser.";
    }
  });

  lockAdminBtn.addEventListener("click", () => {
    dashboard.hidden = true;
    lockBox.hidden = false;
  });
})();
