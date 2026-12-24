(function () {
  const data = window.RESIDENCY_DATA;
  const elements = {
    card: document.getElementById("room-detail-card"),
    image: document.getElementById("room-detail-image"),
    category: document.getElementById("room-detail-category"),
    title: document.getElementById("room-detail-title"),
    description: document.getElementById("room-detail-description"),
    specs: document.getElementById("room-detail-specs"),
    price: document.getElementById("room-detail-price"),
    status: document.getElementById("room-detail-status")
  };

  if (!data || !elements.card) {
    throw new Error("Room details could not be initialized.");
  }

  try {
    const rawAdmin = localStorage.getItem("sudhara_residency_admin_v1");
    if (rawAdmin) {
      const saved = JSON.parse(rawAdmin);
      if (Array.isArray(saved.rooms) && saved.rooms.length === data.rooms.length) {
        data.rooms = data.rooms.map((room, index) => ({ ...room, ...saved.rooms[index] }));
      }
    }
  } catch {
    // Ignore malformed admin overrides, matching the main page behavior.
  }

  const roomNumber = new URLSearchParams(window.location.search).get("room");
  const room = data.rooms.find((item) => String(item.number) === roomNumber);

  if (!room) {
    elements.card.classList.add("room-detail-card-no-image");
    elements.image.hidden = true;
    elements.category.hidden = true;
    elements.title.textContent = "Room details unavailable";
    elements.description.textContent = "Choose a room from the full room list to view its details.";
    elements.specs.replaceChildren();
    elements.price.textContent = "";
    elements.status.textContent = "";
    document.title = "Room Details | Sudhara Residency";
    return;
  }

  document.title = `${room.name} | Sudhara Residency`;
  elements.title.textContent = room.name;
  elements.category.textContent = room.category;
  elements.description.textContent = `${room.capacity} • ${room.bed}`;
  elements.price.textContent = room.tariff;
  const availableRoomCount = Number(room.availableRooms) || 0;
  elements.status.textContent =
    room.status === "Sold"
      ? "Sold Out"
      : availableRoomCount > 0
      ? `${availableRoomCount} Room${availableRoomCount === 1 ? "" : "s"} Available${
          room.availableAcRooms !== undefined && room.availableNonAcRooms !== undefined
            ? ` (${room.availableAcRooms} A/C, ${room.availableNonAcRooms} Non A/C)`
            : ""
        }`
      : room.status;
  elements.status.className = `room-status-pill ${
    room.status === "Sold"
      ? "status-sold"
      : availableRoomCount > 0 || room.status === "Available"
      ? "status-available"
      : ""
  }`;

  if (room.image) {
    elements.image.src = room.image;
    elements.image.alt = `${room.name} at Sudhara Residency`;
  } else {
    elements.card.classList.add("room-detail-card-no-image");
    elements.image.hidden = true;
  }

  elements.specs.replaceChildren(
    ...room.features.map((feature) => {
      const item = document.createElement("li");
      item.textContent = feature;
      return item;
    })
  );
})();
