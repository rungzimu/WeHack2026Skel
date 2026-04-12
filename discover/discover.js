/*
window.addEventListener("DOMContentLoaded", () => {
  const overlay = document.querySelector(".transition-overlay");
  const wrapper = document.querySelector(".page-wrapper");
  setTimeout(() => {
    overlay.classList.add("fade-out");
    wrapper.classList.add("visible");
  }, 100);

  loadEvents();
});

const BASE_URL = "https://event-app-backend-vocg.onrender.com";

const prefs = JSON.parse(localStorage.getItem("userPreferences")) || {
  interests: [], eventTypes: [], price: "No Preference"
};

const interestToFilter = {
  "♪ Music": { label: "Music", tag: "music" },
  "🎨 Art & Museums": { label: "Museums", tag: "museum" },
  "🍴 Food & Dining": { label: "Food", tag: "food" },
  "☕ Cafés": { label: "Cafés", tag: "café" },
  "✈ Outdoor Activities": { label: "Parks", tag: "park" },
  "🎬 Film & Cinema": { label: "Film", tag: "film" },
  "💪 Fitness & Wellness": { label: "Fitness", tag: "fitness" },
  "📷 Photography": { label: "Photography", tag: "photography" },
};

const eventTypeToFilter = {
  "New cafés": { label: "Cafés", tag: "café" },
  "Park events": { label: "Parks", tag: "park" },
  "Museum exhibitions": { label: "Museums", tag: "museum" },
  "Live music": { label: "Music", tag: "music" },
  "Food festivals": { label: "Food", tag: "food" },
  "Art shows": { label: "Art", tag: "art" },
  "Markets": { label: "Markets", tag: "market" },
  "Cultural events": { label: "Culture", tag: "culture" },
};

const userFilters = new Map();
prefs.interests.forEach(i => {
  if (interestToFilter[i]) userFilters.set(interestToFilter[i].label, interestToFilter[i].tag);
});
prefs.eventTypes.forEach(e => {
  if (eventTypeToFilter[e]) userFilters.set(eventTypeToFilter[e].label, eventTypeToFilter[e].tag);
});

const filterContainer = document.getElementById("filterContainer");
userFilters.forEach((tag, label) => {
  const btn = document.createElement("button");
  btn.className = "filter";
  btn.textContent = label;
  btn.dataset.tag = tag;
  filterContainer.appendChild(btn);
});

let events = [];
let savedIds = new Set();

function formatTicketmasterEvent(e, id) {
  return {
    id: id,
    title: e.name || "Untitled Event",
    desc: e.info || e.pleaseNote || "An exciting local event you don't want to miss!",
    image: e.images?.[0]?.url || "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400&q=80",
    match: Math.floor(Math.random() * 40) + 60,
    free: e.priceRanges ? e.priceRanges[0]?.min === 0 : false,
    location: e._embedded?.venues?.[0]?.name || "Local Venue",
    date: e.dates?.start?.localDate || "TBD",
    time: e.dates?.start?.localTime?.slice(0, 5) || "TBD",
    tags: [e.classifications?.[0]?.segment?.name?.toLowerCase() || "event"],
    url: e.url || "https://www.ticketmaster.com"
  };
}

function formatGeoapifyPlace(e, id) {
  const props = e.properties;
  const category = props.categories?.[0] || "place";
  const tag = category.includes("restaurant") ? "food" :
               category.includes("cafe") ? "café" :
               category.includes("museum") ? "museum" :
               category.includes("park") ? "park" : "place";

  return {
    id: id,
    title: props.name || "Local Spot",
    desc: `${props.address_line1 || ""} — A great local spot to check out!`,
    image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&q=80",
    match: Math.floor(Math.random() * 30) + 50,
    free: tag === "park",
    location: props.address_line1 || props.city || "Local Area",
    date: "Open Now",
    time: "Check hours",
    tags: [tag],
    url: `https://www.google.com/maps/search/${encodeURIComponent(props.name || "")}`
  };
}

async function loadEvents() {
  const city = "Dallas";
  const cardGrid = document.getElementById("cardGrid");
  cardGrid.innerHTML = `<p style="color:#6b7280; font-size:14px; padding:20px;">Loading events...</p>`;

  try {
    const [eventsRes, placesRes] = await Promise.all([
      fetch(`${BASE_URL}/events?city=${city}`),
      fetch(`${BASE_URL}/places?city=${city}&category=catering.restaurant,leisure.park,entertainment.museum`)
    ]);

    const eventsData = await eventsRes.json();
    const placesData = await placesRes.json();

    const ticketmasterEvents = Array.isArray(eventsData)
      ? eventsData.slice(0, 6).map((e, i) => formatTicketmasterEvent(e, i + 1))
      : [];

    const geoapifyPlaces = Array.isArray(placesData)
      ? placesData.slice(0, 4).map((e, i) => formatGeoapifyPlace(e, i + 100))
      : [];

    events = [...ticketmasterEvents, ...geoapifyPlaces];

    if (events.length === 0) {
      cardGrid.innerHTML = `<p style="color:#6b7280; font-size:14px; padding:20px;">No events found!</p>`;
      return;
    }

    const preferredTags = [...userFilters.values()];
    const matchedEvents = preferredTags.length > 0
      ? events.filter(e => e.tags.some(t => preferredTags.includes(t)))
      : events;

    renderCards(matchedEvents.length > 0 ? matchedEvents : events);
    renderFavorites();

    document.querySelector(".greeting p").textContent =
      `We found ${events.length} events you might love`;

  } catch (err) {
    console.error("Failed to load events:", err);
    cardGrid.innerHTML = `<p style="color:#ff5c8d; font-size:14px; padding:20px;">Couldn't load events — check your connection!</p>`;
  }
}

filterContainer.addEventListener("click", e => {
  const btn = e.target.closest(".filter");
  if (!btn) return;
  document.querySelectorAll(".filter").forEach(f => f.classList.remove("active"));
  btn.classList.add("active");
  const tag = btn.dataset.tag;
  if (!tag) { renderCards(events); }
  else {
    const filtered = events.filter(ev => ev.tags.some(t => t === tag));
    renderCards(filtered.length > 0 ? filtered : events);
  }
});

const heartOutline = `<svg width="16" height="15" viewBox="0 0 32 30" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 28S2 19 2 9.5A7.5 7.5 0 0 1 16 5.5 7.5 7.5 0 0 1 30 9.5C30 19 16 28 16 28Z" stroke="#ff5c8d" stroke-width="2" fill="none"/></svg>`;
const heartFilled = `<svg width="16" height="15" viewBox="0 0 32 30" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 28S2 19 2 9.5A7.5 7.5 0 0 1 16 5.5 7.5 7.5 0 0 1 30 9.5C30 19 16 28 16 28Z" fill="#ff5c8d"/></svg>`;

function makeCard(e) {
  const saved = savedIds.has(e.id);
  return `
    <div class="card" data-id="${e.id}">
      <div class="card-img">
        <img src="${e.image}" alt="${e.title}" />
        <span class="match-badge">⭐ ${e.match}% Match</span>
        ${e.free ? '<span class="free-badge">Free</span>' : ''}
        <button class="save-btn ${saved ? 'saved' : ''}" data-id="${e.id}">${saved ? heartFilled : heartOutline}</button>
      </div>
      <div class="card-body">
        <p class="card-title">${e.title}</p>
        <p class="card-desc">${e.desc}</p>
        <div class="card-meta">
          <span>📍 ${e.location}</span>
          <span>📅 ${e.date}</span>
          <span>🕐 ${e.time}</span>
        </div>
        <div class="card-tags">${e.tags.map(t => `<span class="card-tag">${t}</span>`).join("")}</div>
        <button class="get-details" onclick="window.open('${e.url}', '_blank')">Get Details</button>
      </div>
    </div>`;
}

function renderCards(list) {
  document.getElementById("cardGrid").innerHTML = list.map(makeCard).join("");
}

function renderFavorites() {
  const favGrid = document.getElementById("favGrid");
  const favEmpty = document.getElementById("favEmpty");
  const saved = events.filter(e => savedIds.has(e.id));
  if (saved.length === 0) {
    favGrid.innerHTML = "";
    favEmpty.style.display = "block";
  } else {
    favEmpty.style.display = "none";
    favGrid.innerHTML = saved.map(makeCard).join("");
  }
}

document.addEventListener("click", e => {
  const btn = e.target.closest(".save-btn");
  if (!btn) return;
  const id = parseInt(btn.dataset.id);
  if (savedIds.has(id)) { savedIds.delete(id); } else { savedIds.add(id); }
  const activeFilter = document.querySelector(".filter.active");
  const tag = activeFilter ? activeFilter.dataset.tag : null;
  if (!tag) { renderCards(events); }
  else {
    const filtered = events.filter(ev => ev.tags.some(t => t === tag));
    renderCards(filtered);
  }
  renderFavorites();
});

document.querySelectorAll(".nav-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
  });
});

function navigateTo(page) {
  document.body.style.transition = "opacity 0.5s ease";
  document.body.style.opacity = "0";
  setTimeout(() => { window.location.href = page; }, 500);
}
  */

window.addEventListener("DOMContentLoaded", () => {
  const overlay = document.querySelector(".transition-overlay");
  const wrapper = document.querySelector(".page-wrapper");
  setTimeout(() => {
    overlay.classList.add("fade-out");
    wrapper.classList.add("visible");
  }, 100);

  loadEvents();
});

const CHRISTINE_URL = "https://event-app-backend-vocg.onrender.com";
const JEN_URL = "https://event-discover-backend.onrender.com";

const prefs = JSON.parse(localStorage.getItem("userPreferences")) || {
  interests: [], eventTypes: [], price: "No Preference"
};

const interestToFilter = {
  "♪ Music": { label: "Music", tag: "music" },
  "🎨 Art & Museums": { label: "Museums", tag: "museum" },
  "🍴 Food & Dining": { label: "Food", tag: "food" },
  "☕ Cafés": { label: "Cafés", tag: "café" },
  "✈ Outdoor Activities": { label: "Parks", tag: "park" },
  "🎬 Film & Cinema": { label: "Film", tag: "film" },
  "💪 Fitness & Wellness": { label: "Fitness", tag: "fitness" },
  "📷 Photography": { label: "Photography", tag: "photography" },
};

const eventTypeToFilter = {
  "New cafés": { label: "Cafés", tag: "café" },
  "Park events": { label: "Parks", tag: "park" },
  "Museum exhibitions": { label: "Museums", tag: "museum" },
  "Live music": { label: "Music", tag: "music" },
  "Food festivals": { label: "Food", tag: "food" },
  "Art shows": { label: "Art", tag: "art" },
  "Markets": { label: "Markets", tag: "market" },
  "Cultural events": { label: "Culture", tag: "culture" },
};

const userFilters = new Map();
prefs.interests.forEach(i => {
  if (interestToFilter[i]) userFilters.set(interestToFilter[i].label, interestToFilter[i].tag);
});
prefs.eventTypes.forEach(e => {
  if (eventTypeToFilter[e]) userFilters.set(eventTypeToFilter[e].label, eventTypeToFilter[e].tag);
});

const filterContainer = document.getElementById("filterContainer");
userFilters.forEach((tag, label) => {
  const btn = document.createElement("button");
  btn.className = "filter";
  btn.textContent = label;
  btn.dataset.tag = tag;
  filterContainer.appendChild(btn);
});

let events = [];
let savedIds = new Set();

// Map Jen's category to a tag
function categoryToTag(category) {
  if (!category) return "event";
  const c = category.toLowerCase();
  if (c.includes("food") || c.includes("restaurant")) return "food";
  if (c.includes("park") || c.includes("outdoor")) return "park";
  if (c.includes("museum") || c.includes("art")) return "museum";
  if (c.includes("music")) return "music";
  if (c.includes("café") || c.includes("cafe")) return "café";
  if (c.includes("film")) return "film";
  if (c.includes("market")) return "market";
  if (c.includes("culture")) return "culture";
  return "event";
}

// Format Jen's event to card format
function formatJenEvent(e, id) {
  return {
    id: id,
    title: e.title || "Untitled Event",
    desc: e.description || "An exciting local event you don't want to miss!",
    image: getImageForCategory(e.category),
    match: Math.floor(Math.random() * 40) + 60,
    free: e.isFree || e.free || false,
    location: e.location || "Local Venue",
    date: "Upcoming",
    time: "Check details",
    tags: [categoryToTag(e.category)],
    url: "https://www.ticketmaster.com"
  };
}

// Give a nice image based on category
function getImageForCategory(category) {
  if (!category) return "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400&q=80";
  const c = category.toLowerCase();
  if (c.includes("food") || c.includes("restaurant")) return "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&q=80";
  if (c.includes("park") || c.includes("outdoor")) return "https://images.unsplash.com/photo-1490750967868-88df5691cc80?w=400&q=80";
  if (c.includes("museum")) return "https://images.unsplash.com/photo-1531243269054-5ebf6f34081e?w=400&q=80";
  if (c.includes("music")) return "https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=400&q=80";
  if (c.includes("café") || c.includes("cafe")) return "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400&q=80";
  if (c.includes("film")) return "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=400&q=80";
  if (c.includes("market")) return "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&q=80";
  return "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400&q=80";
}

// Format Geoapify place to card format
function formatGeoapifyPlace(e, id) {
  const props = e.properties;
  const category = props.categories?.[0] || "place";
  const tag = category.includes("restaurant") ? "food" :
               category.includes("cafe") ? "café" :
               category.includes("museum") ? "museum" :
               category.includes("park") ? "park" : "place";

  return {
    id: id,
    title: props.name || "Local Spot",
    desc: `${props.address_line1 || ""} — A great local spot to check out!`,
    image: getImageForCategory(tag),
    match: Math.floor(Math.random() * 30) + 50,
    free: tag === "park",
    location: props.address_line1 || props.city || "Local Area",
    date: "Open Now",
    time: "Check hours",
    tags: [tag],
    url: `https://www.google.com/maps/search/${encodeURIComponent(props.name || "")}`
  };
}

async function loadEvents() {
  const city = "Dallas";
  const interests = prefs.interests.join(",");
  const budget = prefs.price === "Free Only" ? "free" :
                 prefs.price === "Paid Events" ? "paid" : "any";
  const cardGrid = document.getElementById("cardGrid");
  cardGrid.innerHTML = `<p style="color:#6b7280; font-size:14px; padding:20px;">Loading events...</p>`;

  try {
    // Call all three in parallel
    const [jenRes, placesRes] = await Promise.all([
      fetch(`${JEN_URL}/api/events?city=${city}&interests=${encodeURIComponent(interests)}&budget=${budget}`),
      fetch(`${CHRISTINE_URL}/places?city=${city}&category=catering.restaurant,leisure.park,entertainment.museum`)
    ]);

    const jenData = await jenRes.json();
    const placesData = await placesRes.json();

    // Format Jen's filtered events
    const jenEvents = Array.isArray(jenData)
      ? jenData.slice(0, 8).map((e, i) => formatJenEvent(e, i + 1))
      : [];

    // Format Geoapify places
    const geoapifyPlaces = Array.isArray(placesData)
      ? placesData.slice(0, 4).map((e, i) => formatGeoapifyPlace(e, i + 100))
      : [];

    // Combine both
    events = [...jenEvents, ...geoapifyPlaces];

    if (events.length === 0) {
      cardGrid.innerHTML = `<p style="color:#6b7280; font-size:14px; padding:20px;">No events found!</p>`;
      return;
    }

    const preferredTags = [...userFilters.values()];
    const matchedEvents = preferredTags.length > 0
      ? events.filter(e => e.tags.some(t => preferredTags.includes(t)))
      : events;

    renderCards(matchedEvents.length > 0 ? matchedEvents : events);
    renderFavorites();

    document.querySelector(".greeting p").textContent =
      `We found ${events.length} events you might love`;

  } catch (err) {
    console.error("Failed to load events:", err);
    // Fall back to Christine's backend if Jen's is down
    try {
      const eventsRes = await fetch(`${CHRISTINE_URL}/events?city=${city}`);
      const eventsData = await eventsRes.json();
      events = Array.isArray(eventsData)
        ? eventsData.slice(0, 8).map((e, i) => formatJenEvent(e, i + 1))
        : [];
      renderCards(events);
      renderFavorites();
    } catch (err2) {
      cardGrid.innerHTML = `<p style="color:#ff5c8d; font-size:14px; padding:20px;">Couldn't load events — check your connection!</p>`;
    }
  }
}

filterContainer.addEventListener("click", e => {
  const btn = e.target.closest(".filter");
  if (!btn) return;
  document.querySelectorAll(".filter").forEach(f => f.classList.remove("active"));
  btn.classList.add("active");
  const tag = btn.dataset.tag;
  if (!tag) { renderCards(events); }
  else {
    const filtered = events.filter(ev => ev.tags.some(t => t === tag));
    renderCards(filtered.length > 0 ? filtered : events);
  }
});

const heartOutline = `<svg width="16" height="15" viewBox="0 0 32 30" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 28S2 19 2 9.5A7.5 7.5 0 0 1 16 5.5 7.5 7.5 0 0 1 30 9.5C30 19 16 28 16 28Z" stroke="#ff5c8d" stroke-width="2" fill="none"/></svg>`;
const heartFilled = `<svg width="16" height="15" viewBox="0 0 32 30" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 28S2 19 2 9.5A7.5 7.5 0 0 1 16 5.5 7.5 7.5 0 0 1 30 9.5C30 19 16 28 16 28Z" fill="#ff5c8d"/></svg>`;

function makeCard(e) {
  const saved = savedIds.has(e.id);
  return `
    <div class="card" data-id="${e.id}">
      <div class="card-img">
        <img src="${e.image}" alt="${e.title}" />
        <span class="match-badge">⭐ ${e.match}% Match</span>
        ${e.free ? '<span class="free-badge">Free</span>' : ''}
        <button class="save-btn ${saved ? 'saved' : ''}" data-id="${e.id}">${saved ? heartFilled : heartOutline}</button>
      </div>
      <div class="card-body">
        <p class="card-title">${e.title}</p>
        <p class="card-desc">${e.desc}</p>
        <div class="card-meta">
          <span>📍 ${e.location}</span>
          <span>📅 ${e.date}</span>
          <span>🕐 ${e.time}</span>
        </div>
        <div class="card-tags">${e.tags.map(t => `<span class="card-tag">${t}</span>`).join("")}</div>
        <button class="get-details" onclick="window.open('${e.url}', '_blank')">Get Details</button>
      </div>
    </div>`;
}

function renderCards(list) {
  document.getElementById("cardGrid").innerHTML = list.map(makeCard).join("");
}

function renderFavorites() {
  const favGrid = document.getElementById("favGrid");
  const favEmpty = document.getElementById("favEmpty");
  const saved = events.filter(e => savedIds.has(e.id));
  if (saved.length === 0) {
    favGrid.innerHTML = "";
    favEmpty.style.display = "block";
  } else {
    favEmpty.style.display = "none";
    favGrid.innerHTML = saved.map(makeCard).join("");
  }
}

document.addEventListener("click", e => {
  const btn = e.target.closest(".save-btn");
  if (!btn) return;
  const id = parseInt(btn.dataset.id);
  if (savedIds.has(id)) { savedIds.delete(id); } else { savedIds.add(id); }
  const activeFilter = document.querySelector(".filter.active");
  const tag = activeFilter ? activeFilter.dataset.tag : null;
  if (!tag) { renderCards(events); }
  else {
    const filtered = events.filter(ev => ev.tags.some(t => t === tag));
    renderCards(filtered);
  }
  renderFavorites();
});

document.querySelectorAll(".nav-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
  });
});

function navigateTo(page) {
  document.body.style.transition = "opacity 0.5s ease";
  document.body.style.opacity = "0";
  setTimeout(() => { window.location.href = page; }, 500);
}