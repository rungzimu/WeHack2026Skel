window.addEventListener("DOMContentLoaded", () => {
  const overlay = document.querySelector(".transition-overlay");
  const wrapper = document.querySelector(".page-wrapper");
  setTimeout(() => {
    overlay.classList.add("fade-out");
    wrapper.classList.add("visible");
  }, 100);

  const prefs = JSON.parse(localStorage.getItem("userPreferences")) || {};
  const alertPrefs = JSON.parse(localStorage.getItem("alertPreferences")) || {
    email: false, push: true, alerts: {}
  };

  const distance = prefs.distance || 10;
  document.getElementById("statDistance").textContent = distance + "mi";

  const interests = prefs.interests || [];
  document.getElementById("statInterests").textContent = interests.length;

  const interestToAlert = {
    "♪ Music": { icon: "🎵", title: "Live Music", desc: "Concerts, open mics, and live performances" },
    "🎨 Art & Museums": { icon: "🎨", title: "Museum Tickets", desc: "Free museum days and special exhibitions" },
    "🍴 Food & Dining": { icon: "🍴", title: "Food Events", desc: "Food festivals, pop-ups and dining experiences" },
    "☕ Cafés": { icon: "☕", title: "New Cafés", desc: "Be the first to know about new café openings" },
    "✈ Outdoor Activities": { icon: "📍", title: "Park Events", desc: "Free outdoor activities and park gatherings" },
    "🎬 Film & Cinema": { icon: "🎬", title: "Film Screenings", desc: "Outdoor screenings and film festivals" },
    "💪 Fitness & Wellness": { icon: "💪", title: "Fitness Events", desc: "Workout classes and wellness events" },
    "📷 Photography": { icon: "📷", title: "Photography Events", desc: "Photo walks and exhibitions" },
  };

  const eventTypeToAlert = {
    "New cafés": { icon: "☕", title: "New Cafés", desc: "Be the first to know about new café openings" },
    "Park events": { icon: "📍", title: "Park Events", desc: "Free outdoor activities and park gatherings" },
    "Museum exhibitions": { icon: "🎨", title: "Museum Tickets", desc: "Free museum days and special exhibitions" },
    "Live music": { icon: "🎵", title: "Live Music", desc: "Concerts, open mics, and live performances" },
    "Food festivals": { icon: "🍴", title: "Food Festivals", desc: "Food festivals and dining events" },
    "Art shows": { icon: "🖼", title: "Art Shows", desc: "Local art shows and gallery openings" },
    "Markets": { icon: "🛍", title: "Markets", desc: "Local markets and shopping events" },
    "Cultural events": { icon: "🌍", title: "Cultural Events", desc: "Cultural festivals and community events" },
  };

  const alertMap = new Map();
  interests.forEach(i => {
    if (interestToAlert[i]) alertMap.set(interestToAlert[i].title, interestToAlert[i]);
  });
  (prefs.eventTypes || []).forEach(e => {
    if (eventTypeToAlert[e]) alertMap.set(eventTypeToAlert[e].title, eventTypeToAlert[e]);
  });
  alertMap.set("Trending Events", { icon: "⭐", title: "Trending Events", desc: "Popular events in your area with high match scores" });

  const alertList = document.getElementById("alertList");
  alertList.innerHTML = "";
  alertMap.forEach((alert, key) => {
    const isOn = alertPrefs.alerts[key] || false;
    const item = document.createElement("div");
    item.className = "alert-item";
    item.innerHTML = `
      <div class="alert-left">
        <span class="alert-icon">${alert.icon}</span>
        <div>
          <p class="alert-title">${alert.title}</p>
          <p class="alert-desc">${alert.desc}</p>
        </div>
      </div>
      <div class="toggle ${isOn ? 'on' : ''}" data-key="${key}"><span></span></div>
    `;
    alertList.appendChild(item);
  });

  if (alertPrefs.email) {
    document.getElementById("emailToggle").classList.add("on");
    document.getElementById("emailCard").classList.add("active");
  }
  if (alertPrefs.push) {
    document.getElementById("pushToggle").classList.add("on");
    document.getElementById("pushCard").classList.add("active");
  }

  updateActiveAlerts();
});

function updateActiveAlerts() {
  const activeCount = document.querySelectorAll("#alertList .toggle.on").length;
  document.getElementById("statAlerts").textContent = activeCount;
}

function saveAlertPrefs() {
  const alertPrefs = {
    email: document.getElementById("emailToggle").classList.contains("on"),
    push: document.getElementById("pushToggle").classList.contains("on"),
    alerts: {}
  };
  document.querySelectorAll("#alertList .toggle").forEach(toggle => {
    alertPrefs.alerts[toggle.dataset.key] = toggle.classList.contains("on");
  });
  localStorage.setItem("alertPreferences", JSON.stringify(alertPrefs));
}

document.addEventListener("click", e => {
  const toggle = e.target.closest("#alertList .toggle");
  if (toggle) {
    toggle.classList.toggle("on");
    updateActiveAlerts();
    saveAlertPrefs();
  }
});

document.getElementById("emailToggle").addEventListener("click", () => {
  const emailToggle = document.getElementById("emailToggle");
  const emailCard = document.getElementById("emailCard");
  emailToggle.classList.toggle("on");
  emailCard.classList.toggle("active", emailToggle.classList.contains("on"));
  saveAlertPrefs();
});

document.getElementById("pushToggle").addEventListener("click", () => {
  const pushToggle = document.getElementById("pushToggle");
  const pushCard = document.getElementById("pushCard");
  pushToggle.classList.toggle("on");
  pushCard.classList.toggle("active", pushToggle.classList.contains("on"));
  saveAlertPrefs();
});

document.querySelector(".save-btn-main").addEventListener("click", () => {
  saveAlertPrefs();
  const btn = document.querySelector(".save-btn-main");
  btn.textContent = "✓ Saved!";
  btn.style.background = "linear-gradient(135deg, #34d399, #10b981)";
  setTimeout(() => {
    btn.textContent = "Save Alert Preferences";
    btn.style.background = "";
  }, 2000);
});

function navigateTo(page) {
  document.body.style.transition = "opacity 0.5s ease";
  document.body.style.opacity = "0";
  setTimeout(() => { window.location.href = page; }, 500);
}
