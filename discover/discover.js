window.addEventListener("DOMContentLoaded", () => {
  const overlay = document.querySelector(".transition-overlay");
  const wrapper = document.querySelector(".page-wrapper");
  setTimeout(() => {
    overlay.classList.add("fade-out");
    wrapper.classList.add("visible");
  }, 100);
});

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

filterContainer.addEventListener("click", e => {
  const btn = e.target.closest(".filter");
  if (!btn) return;
  document.querySelectorAll(".filter").forEach(f => f.classList.remove("active"));
  btn.classList.add("active");
  const tag = btn.dataset.tag;
  if (!tag) { renderCards(matchedEvents); }
  else {
    const filtered = events.filter(ev => ev.tags.some(t => t === tag));
    renderCards(filtered);
  }
});

const events = [
  { id: 1, title: "The Corner Café Grand Opening", desc: "New artisan café opening with complimentary pastries and coffee tasting. Cozy atmosphere with local art.", image: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400&q=80", match: 80, free: true, location: "234 Main Street", date: "Sat, Apr 11", time: "9:00 AM", tags: ["coffee", "café", "food", "art"], url: "https://www.eventbrite.com" },
  { id: 2, title: "Sunset Jazz at Riverside Park", desc: "Free outdoor jazz concert featuring local musicians. Bring a blanket and enjoy the music by the water.", image: "https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=400&q=80", match: 48, free: true, location: "Riverside Park", date: "Tue, Apr 14", time: "6:00 PM", tags: ["music", "outdoor", "park", "free"], url: "https://www.eventbrite.com" },
  { id: 3, title: "Spring Wildflower Festival", desc: "Celebrate spring with guided nature walks and local food vendors.", image: "https://images.unsplash.com/photo-1490750967868-88df5691cc80?w=400&q=80", match: 40, free: false, location: "Botanic Gardens", date: "Sat, Apr 18", time: "10:00 AM", tags: ["outdoor", "festival", "nature", "park"], url: "https://www.eventbrite.com" },
  { id: 4, title: "Downtown Night Market", desc: "Browse unique local vendors, street food, and live performances in the heart of downtown.", image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&q=80", match: 35, free: false, location: "Downtown Plaza", date: "Fri, Apr 17", time: "5:00 PM", tags: ["food", "market", "nightlife"], url: "https://www.eventbrite.com" },
  { id: 5, title: "Modern Art Exhibition", desc: "Explore cutting-edge works from emerging local artists across multiple galleries.", image: "https://images.unsplash.com/photo-1531243269054-5ebf6f34081e?w=400&q=80", match: 72, free: false, location: "City Art Museum", date: "Sun, Apr 19", time: "11:00 AM", tags: ["art", "museum", "culture"], url: "https://www.eventbrite.com" },
  { id: 6, title: "Matcha Tasting Experience", desc: "A limited-time matcha tasting experience featuring rare Japanese matcha varieties.", image: "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=400&q=80", match: 91, free: false, location: "The Brew Lab", date: "Sat, Apr 11", time: "12:00 PM", tags: ["matcha", "café", "food"], url: "https://www.eventbrite.com" },
  { id: 7, title: "Outdoor Film Night", desc: "Watch a classic film under the stars with friends and family.", image: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=400&q=80", match: 65, free: true, location: "City Park Amphitheater", date: "Fri, Apr 18", time: "7:30 PM", tags: ["film", "outdoor", "park", "free"], url: "https://www.eventbrite.com" },
  { id: 8, title: "Local Food Festival", desc: "Taste dishes from over 30 local restaurants and food vendors.", image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&q=80", match: 78, free: false, location: "Main Street", date: "Sun, Apr 20", time: "11:00 AM", tags: ["food", "festival", "culture"], url: "https://www.eventbrite.com" }
];

let savedIds = new Set();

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

const preferredTags = [...userFilters.values()];
const matchedEvents = preferredTags.length > 0
  ? events.filter(e => e.tags.some(t => preferredTags.includes(t)))
  : events;

renderCards(matchedEvents);
renderFavorites();

document.addEventListener("click", e => {
  const btn = e.target.closest(".save-btn");
  if (!btn) return;
  const id = parseInt(btn.dataset.id);
  if (savedIds.has(id)) { savedIds.delete(id); } else { savedIds.add(id); }
  const activeFilter = document.querySelector(".filter.active");
  const tag = activeFilter ? activeFilter.dataset.tag : null;
  if (!tag) { renderCards(matchedEvents); }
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
