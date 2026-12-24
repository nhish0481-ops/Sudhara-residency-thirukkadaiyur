// Central configuration for the Residency Website.
// Update these fields when you have your upcoming details, photos, and contact info.

window.RESIDENCY_DATA = {
  brand: {
    name: "Sudhara Residency",
    tamilName: "சுதாரா ரெசிடென்சி",
    tagline: "A/C & Non A/C Rooms — Near Bus Stand & Temple",
    subtitle:
      "Spacious rooms with neat, clean maintenance give you a relaxed stay. Enjoy safe parking and dedicated driver room for added convenience. Everything is kept tidy, so you can just relax.",
    phone: "+91 94862 82072",
    secondaryPhone: "+91 97878 15022",
    whatsapp: "919486282072",
    email: "bookings@sudhararesidency.com",
    address: "Sudhara Residency, Thirukkadaiyur",
    checkIn: "4pm",
    checkOut: "3pm"
  },
  highlights: [
    {
      id: "dining-hall",
      icon: "dining",
      title: "Dining Hall Available",
      accentTitle: "Order Only"
    },
    {
      id: "bus-stand",
      icon: "location",
      title: "Near at Bus Stand &",
      accentTitle: "Abhirami Temple"
    },
    {
      id: "parking",
      icon: "car",
      title: "Spacious",
      accentTitle: "Car Parking Area"
    },
    {
      id: "driver-room",
      icon: "bed",
      title: "Drivers",
      accentTitle: "Rooms"
    },
    {
      id: "wifi",
      icon: "wifi",
      title: "Free",
      accentTitle: "Wi-Fi"
    },
    {
      id: "cctv",
      icon: "cctv",
      title: "24 x 7 Security",
      accentTitle: "CCTV Surveillance"
    },
    {
      id: "clean-rooms",
      icon: "bed-clean",
      title: "Neat & Clean",
      accentTitle: "Rooms"
    },
    {
      id: "services",
      icon: "handshake",
      title: "Friendly",
      accentTitle: "Services"
    },
    {
      id: "events",
      icon: "events",
      title: "A to Z",
      accentTitle: "Events Arrangement"
    }
  ],
  rooms: Array.from({ length: 16 }, (_, index) => {
    const roomNumber = 101 + index;
    const floor = index < 8 ? "Ground Floor" : "1st Floor";
    let category = "Standard Room";
    let capacity = "2 Guests";
    let bed = "Queen Bed";
    let tariff = "Tariff Coming Soon";
    let availableRooms = 0;
    let features = ["A/C & Non A/C", "TV Facility", "Attached Bathroom", "Heat Water", "Free Wi-Fi"];

    if (roomNumber === 101) {
      availableRooms = 9;
      category = "Standard Room";
      capacity = "2 Adults";
      bed = "King Size Bed";
      tariff = "₹1,300 / Night";
      features = [
        "A/C & Non A/C",
        "Attached Bathroom",
        "TV Facility",
        "Heat Water",
        "Free Wi-Fi"
      ];
    } else if (roomNumber === 103) {
      availableRooms = 5;
      category = "Deluxe Room";
      capacity = "3 Adults";
      bed = "1 King Size Bed + 1 Single Bed";
    } else if (roomNumber === 104) {
      availableRooms = 1;
      category = "Family Suite";
      capacity = "6 Adults";
      bed = "2 King Size Beds";
      features = [
        "A/C & Non A/C",
        "TV Facility",
        "2 Attached Bathrooms",
        "Heat Water",
        "Free Wi-Fi"
      ];
    } else if (roomNumber === 105) {
      availableRooms = 1;
      category = "Family Suite";
      capacity = "10 Adults";
      bed = "3 Double Beds + 1 King Size Bed + 1 Single Bed";
      features = [
        "A/C & Non A/C",
        "TV Facility",
        "2 Attached Bathrooms",
        "Heat Water",
        "Free Wi-Fi"
      ];
    } else if (index >= 6 && index < 12) {
      category = "Deluxe Room";
      capacity = "2–3 Guests";
      bed = "King Bed";
      features = ["A/C & Non A/C", "TV Facility", "Attached Bathroom", "Heat Water", "Free Wi-Fi"];
    } else if (index >= 12) {
      category = "Family Suite";
      capacity = "4 Guests";
      bed = "King + Extra Bed";
      features = ["A/C & Non A/C", "TV Facility", "Attached Bathroom", "Heat Water", "Priority Parking", "Free Wi-Fi"];
    }

    return {
      number: String(roomNumber),
      name:
        roomNumber === 101
          ? "Deluxe Double Room"
          : roomNumber === 103
          ? "Deluxe Triple Room"
          : roomNumber === 104
          ? "Family Room"
          : roomNumber === 105
          ? "Super Family Room"
          : `Room ${roomNumber}`,
      category,
      floor,
      capacity,
      bed,
      tariff,
      availableRooms,
      ...(roomNumber === 101
        ? { availableAcRooms: 7, availableNonAcRooms: 2 }
        : {}),
      image:
        roomNumber === 101
          ? "single-bed-room.jpg"
          : roomNumber === 103
          ? "deluxe-triple-room.jpg"
          : roomNumber === 104
          ? "family-room.jpg"
          : roomNumber === 105
          ? "super-family-room.jpg"
          : "",
      status: availableRooms > 0 ? "Available" : "Ready for Details",
      features
    };
  }).filter((room) => room.number !== "102"),
  upcomingUpdates: [
    {
      title: "Official Property Photos & Room Gallery",
      status: "Upcoming Upload",
      note: "High-resolution photos of all 16 rooms, exterior, parking, and driver cottage."
    },
    {
      title: "Seasonal Room Tariffs & Group Packages",
      status: "Upcoming Upload",
      note: "Daily rates, family stay packages, and long-stay corporate pricing."
    },
    {
      title: "Exact Location Pin & Nearby Landmarks",
      status: "Upcoming Upload",
      note: "Google Maps embed, distance in meters from the bus stand, and local dining guide."
    }
  ]
};
