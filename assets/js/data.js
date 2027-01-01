/* Default content for the DEMO restaurant "Hinoki Izakaya & Sake Bar".
   Everything here is fictional sample content (555 phone, .example email, invented address).
   The website shows this content when Supabase is not connected.
   After Supabase is connected, everything is edited in the shared admin panel. */

const U = (id, w = 1600) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;

window.SOLA_DEFAULT = {
  settings: {
    name: "Hinoki Izakaya & Sake Bar",
    short_name: "Hinoki",
    tagline: "Small plates, charcoal and sake. Late.",
    intro: "A neighbourhood izakaya: skewers grilled over binchotan charcoal, very fresh fish, warm bowls and a sake list worth a long evening.",
    about_title: "A small room that stays open for one more round",
    about_text: "Hinoki is named after the pale cypress of the counter where most of our guests sit. We cook the way an izakaya does in Japan: plates arrive as they are ready, they are meant to be shared, and nobody is in a hurry.\n\nOur yakitori are grilled to order over binchotan charcoal, our fish comes in three times a week, and our sake list runs from easy and cold to old and warm. Take a seat at the counter and tell us what you like.",
    phone: "+1 555-010-0233",
    email: "hello@hinoki.example",
    address: "18 Lantern Lane, Harbor District, Seabrook, FL 33002",
    maps_link: "",
    hours: "Tuesday – Sunday: 5:00 PM – 11:00 PM\nMonday: Closed",
    price_range: "$30–70 per person",
    features: "Counter seats for 10\nBinchotan charcoal grill\nSake flights\nVegetarian menu on request",
    announcement: "Demo restaurant · Open Tuesday – Sunday, 5–11 PM · Counter seats are held for walk-ins until 6 PM",
    announcement_active: true,
    google_rating: "", google_reviews: "", facebook_rating: "", facebook_reviews: "",
    facebook_url: "", tripadvisor_url: "", instagram_url: "", award: "",
    menu_notes: "Please tell us about any allergies.\nAn 18% gratuity may be added to parties of 6 or more.\nConsuming raw or undercooked fish may increase your risk of foodborne illness.",
    reservation_url: "", reservation_embed: false,
    reservation_note: "Tables are confirmed by email or phone. The counter is first come, first served. For parties larger than 8, please call us."
  },

  slides: [
    { title: "Charcoal, sake and one more round", subtitle: "An izakaya for long evenings in the Harbor District.", image_url: U("photo-1514933651103-005eec06c04b"), cta_label: "Reserve a table", cta_link: "#reserve", cta2_label: "See the menu", cta2_link: "#menu", sort: 1 },
    { title: "Yakitori, grilled to order", subtitle: "Binchotan charcoal, tare glaze and a little smoke.", image_url: U("photo-1498654896293-37aacf113fd9"), cta_label: "See the skewers", cta_link: "#menu", cta2_label: "Reserve a table", cta2_link: "#reserve", sort: 2 },
    { title: "Fish that came in this week", subtitle: "Sashimi and crudo, cut at the counter.", image_url: U("photo-1579871494447-9811cf80d66c"), cta_label: "See the menu", cta_link: "#menu", cta2_label: "Reserve a table", cta2_link: "#reserve", sort: 3 },
    { title: "Sake from cold to warm", subtitle: "Twenty bottles, flights of three and a few surprises.", image_url: U("photo-1555396273-367ea4eb4db5"), cta_label: "Plan your visit", cta_link: "#visit", cta2_label: "Reserve a table", cta2_link: "#reserve", sort: 4 }
  ],

  categories: [
    { key: "yaki", name: "Yakitori", description: "Two skewers per order, grilled over charcoal.", sort: 1 },
    { key: "raw", name: "Sashimi & Crudo", description: "Cut to order.", sort: 2 },
    { key: "small", name: "Otsumami", description: "Small plates to share.", sort: 3 },
    { key: "bowl", name: "Bowls", description: "Ramen and rice, for the end of the evening.", sort: 4 },
    { key: "drink", name: "Sake & Drinks", description: "", sort: 5 },
    { key: "sweet", name: "Sweets", description: "", sort: 6 }
  ],

  items: [
    { cat: "yaki", name: "Chicken Thigh, Tare", description: "Glazed with our house tare, spring onion.", price: 9, tags: ["signature"], image_url: U("photo-1498654896293-37aacf113fd9", 700) },
    { cat: "yaki", name: "Chicken Skin", description: "Grilled until crisp, sea salt, lemon.", price: 7, tags: [] },
    { cat: "yaki", name: "Tsukune", description: "Hand-shaped chicken meatball, egg yolk to dip.", price: 10, tags: [] },
    { cat: "yaki", name: "Shiitake", description: "Brushed with soy butter.", price: 8, tags: ["vegetarian"] },
    { cat: "yaki", name: "Pork Belly, Miso", description: "Marinated two days, sharp mustard.", price: 11, tags: [] },
    { cat: "yaki", name: "Asparagus & Bacon", description: "Spring asparagus wrapped in smoked bacon.", price: 9, tags: ["gluten-free"] },
    { cat: "raw", name: "Salmon Sashimi", description: "Five slices, fresh wasabi, soy.", price: 16, tags: ["gluten-free"], image_url: U("photo-1579871494447-9811cf80d66c", 700) },
    { cat: "raw", name: "Hamachi Crudo", description: "Yellowtail, yuzu, green chili, olive oil.", price: 18, tags: ["spicy", "signature"] },
    { cat: "raw", name: "Tuna Tataki", description: "Seared lightly, ponzu, garlic chips.", price: 19, tags: [] },
    { cat: "raw", name: "Sashimi Moriawase", description: "Chef's selection of five fish for two.", price: 46, tags: ["gluten-free"], image_url: U("photo-1553621042-f6e147245754", 700) },
    { cat: "small", name: "Edamame", description: "Sea salt, or with chili and garlic.", price: 6, tags: ["vegetarian", "gluten-free"] },
    { cat: "small", name: "Karaage", description: "Fried chicken, kewpie mayo, lemon.", price: 12, tags: [] },
    { cat: "small", name: "Agedashi Tofu", description: "Crisp tofu in warm dashi, grated daikon.", price: 10, tags: ["vegetarian"] },
    { cat: "small", name: "Gyoza", description: "Pork and cabbage, pan-fried, five pieces.", price: 11, tags: [] },
    { cat: "small", name: "Cucumber Salad", description: "Sesame, rice vinegar, chili oil.", price: 7, tags: ["vegetarian", "spicy"] },
    { cat: "small", name: "Potato Salad", description: "Creamy, with pickles and a soft egg.", price: 8, tags: ["vegetarian"] },
    { cat: "bowl", name: "Shoyu Ramen", description: "Chicken broth, chashu, egg, nori, bamboo.", price: 17, tags: ["signature"], image_url: U("photo-1569718212165-3a8278d5f624", 700) },
    { cat: "bowl", name: "Spicy Miso Ramen", description: "Miso broth, pork mince, chili, corn.", price: 18, tags: ["spicy"] },
    { cat: "bowl", name: "Garden Ramen", description: "Kombu and mushroom broth, tofu, greens.", price: 16, tags: ["vegetarian"] },
    { cat: "bowl", name: "Ochazuke", description: "Rice with salmon, green tea and nori.", price: 13, tags: [] },
    { cat: "drink", name: "Sake Flight", description: "Three pours: dry, fruity and aged.", price: 21, tags: ["signature"] },
    { cat: "drink", name: "Junmai, Glass", description: "Clean and easy. Served cold or warm.", price: 10, tags: [] },
    { cat: "drink", name: "Highball", description: "Japanese whisky, soda, lemon peel.", price: 12, tags: [] },
    { cat: "drink", name: "Yuzu Sour", description: "Shochu, yuzu, egg white.", price: 13, tags: [] },
    { cat: "drink", name: "Hojicha", description: "Roasted green tea, hot or iced.", price: 5, tags: ["vegetarian"] },
    { cat: "sweet", name: "Matcha Ice Cream", description: "With sweet red beans.", price: 8, tags: ["vegetarian"] },
    { cat: "sweet", name: "Black Sesame Pudding", description: "Brown sugar syrup.", price: 9, tags: ["vegetarian"] }
  ],

  events: [
    { title: "Sake Tasting Night", event_date: "2027-01-23", event_time: "7:00 PM", description: "Six sakes, each with a small plate. Our sake sommelier guides the evening. Limited to 16 seats.", image_url: "", active: true },
    { title: "Valentine's Counter Dinner", event_date: "2027-02-14", event_time: "Two seatings, 6 PM and 8:30 PM", description: "A seven-course omakase at the counter, with a sake pairing for those who want one.", image_url: "", active: true },
    { title: "Hinamatsuri Menu", event_date: "2027-03-03", event_time: "All evening", description: "A seasonal menu for Girls' Day: chirashi, clam soup and sweet rice cakes.", image_url: "", active: true },
    { title: "Ramen Sundays", event_date: null, event_time: "Every Sunday", description: "A different ramen each Sunday, made in small batches. When the broth is gone, it is gone.", image_url: "", active: true }
  ],

  team: [
    { name: "Kenji Arai", role: "Head Chef", bio: "Kenji trained in Osaka and tends the charcoal himself. He grills about two hundred skewers a night and tastes every tare.", image_url: U("photo-1577219491135-ce391730fb2c", 700), sort: 1 },
    { name: "Mika Sato", role: "Sake Sommelier", bio: "Mika tastes every bottle before it makes the list. Tell her what you usually drink and she will find the next one.", image_url: U("photo-1580489944761-15a19d654956", 700), sort: 2 },
    { name: "Tomas Reyes", role: "Counter Lead", bio: "Tomas runs the counter and the door. He knows who likes their sake warm.", image_url: U("photo-1560250097-0b93528c311a", 700), sort: 3 }
  ],

  reviews: [
    { name: "Lena K.", rating: 5, body: "We sat at the counter and watched the skewers being grilled. The thigh with tare is perfect. We stayed for three hours.", approved: true },
    { name: "Omar S.", rating: 5, body: "The sake flight was a great way to try things I would never pick. The staff explained every pour.", approved: true },
    { name: "Priya & Jon", rating: 5, body: "Small room, big flavour. The hamachi crudo and the shoyu ramen are the ones we dream about.", approved: true },
    { name: "Dana W.", rating: 4, body: "Loud in a good way and very friendly. Come early on Fridays or book a table.", approved: true }
  ],

  gallery: [
    { image_url: U("photo-1514933651103-005eec06c04b", 900), caption: "The room" },
    { image_url: U("photo-1498654896293-37aacf113fd9", 900), caption: "Over the charcoal" },
    { image_url: U("photo-1579871494447-9811cf80d66c", 900), caption: "Salmon sashimi" },
    { image_url: U("photo-1569718212165-3a8278d5f624", 900), caption: "Shoyu ramen" },
    { image_url: U("photo-1553621042-f6e147245754", 900), caption: "Moriawase" },
    { image_url: U("photo-1555396273-367ea4eb4db5", 900), caption: "Evening service" },
    { image_url: U("photo-1559339352-11d035aa65de", 900), caption: "At the counter" },
    { image_url: U("photo-1414235077428-338989a2e8c0", 900), caption: "Small plates" }
  ]
};
