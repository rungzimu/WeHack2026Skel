window.addEventListener("DOMContentLoaded", () => {
  const overlay = document.querySelector(".transition-overlay");
  const wrapper = document.querySelector(".page-wrapper");
  setTimeout(() => {
    overlay.classList.add("fade-out");
    wrapper.classList.add("visible");
  }, 100);

  const prefs = JSON.parse(localStorage.getItem("userPreferences")) || {};

  if (prefs.name) document.getElementById("nameInput").value = prefs.name;
  if (prefs.age) {
    document.getElementById("ageRange").value = prefs.age;
    document.getElementById("ageValue").textContent = prefs.age;
  }
  if (prefs.distance) {
    document.getElementById("distRange").value = prefs.distance;
    document.getElementById("distValue").textContent = prefs.distance + " miles";
  }
  if (prefs.group) {
    document.querySelectorAll(".grid.three .option").forEach(btn => {
      if (btn.textContent.trim() === prefs.group) btn.classList.add("active");
    });
  }
  if (prefs.interests) {
    document.querySelectorAll("#interestGrid .tag").forEach(tag => {
      if (prefs.interests.includes(tag.textContent.trim())) tag.classList.add("active");
    });
  }
  if (prefs.eventTypes) {
    document.querySelectorAll("#eventTypeGrid .tag").forEach(tag => {
      if (prefs.eventTypes.includes(tag.textContent.trim())) tag.classList.add("active");
    });
  }
  if (prefs.price) {
    document.querySelectorAll(".price").forEach(btn => {
      const label = btn.querySelector("span");
      if (label && label.textContent.trim() === prefs.price) btn.classList.add("active");
    });
  }
  if (prefs.setting) {
    document.querySelectorAll(".env .grid.two .option").forEach(btn => {
      if (btn.textContent.trim() === prefs.setting) btn.classList.add("active");
    });
  }
});

window.addEventListener("DOMContentLoaded", () => {
  const overlay = document.querySelector(".transition-overlay");
  const wrapper = document.querySelector(".page-wrapper");
  setTimeout(() => {
    overlay.classList.add("fade-out");
    wrapper.classList.add("visible");
  }, 100);
});

const age = document.getElementById("ageRange");
const ageVal = document.getElementById("ageValue");
age.addEventListener("input", () => { ageVal.textContent = age.value; });

const dist = document.getElementById("distRange");
const distVal = document.getElementById("distValue");
dist.addEventListener("input", () => { distVal.textContent = dist.value + " miles"; });

document.querySelectorAll(".field .grid .option").forEach(btn => {
  btn.addEventListener("click", () => {
    const siblings = btn.closest(".grid").querySelectorAll(".option");
    siblings.forEach(s => s.classList.remove("active"));
    btn.classList.add("active");
  });
});

document.querySelectorAll(".tag").forEach(btn => {
  btn.addEventListener("click", () => { btn.classList.toggle("active"); });
});

document.querySelectorAll(".price").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".price").forEach(p => p.classList.remove("active"));
    btn.classList.add("active");
  });
});

document.getElementById("saveBtn").addEventListener("click", () => {
  const selectedInterests = [];
  document.querySelectorAll("#interestGrid .tag.active").forEach(tag => {
    selectedInterests.push(tag.textContent.trim());
  });

  const selectedEventTypes = [];
  document.querySelectorAll("#eventTypeGrid .tag.active").forEach(tag => {
    selectedEventTypes.push(tag.textContent.trim());
  });

  const priceBtn = document.querySelector(".price.active span");
  const price = priceBtn ? priceBtn.textContent.trim() : "No Preference";
  const distance = document.getElementById("distRange").value;
  const name = document.getElementById("nameInput").value.trim();
  const age = document.getElementById("ageRange").value;
  const groupBtn = document.querySelector(".grid.three .option.active");
  const group = groupBtn ? groupBtn.textContent.trim() : "Solo";
  const settingBtn = document.querySelector(".env .grid.two .option.active");
  const setting = settingBtn ? settingBtn.textContent.trim() : "";

  localStorage.setItem("userPreferences", JSON.stringify({
    name, age, group, interests: selectedInterests,
    eventTypes: selectedEventTypes, price, distance, setting
  }));

  const btn = document.getElementById("saveBtn");
  btn.textContent = "✓ Changes Saved!";
  btn.style.background = "linear-gradient(135deg, #34d399, #10b981)";
  setTimeout(() => {
    btn.textContent = "✦ Save Changes";
    btn.style.background = "";
    document.body.style.transition = "opacity 0.5s ease";
    document.body.style.opacity = "0";
    setTimeout(() => { window.location.href = "../discover/discover.html"; }, 500);
  }, 1500);
});

function navigateTo(page) {
  document.body.style.transition = "opacity 0.5s ease";
  document.body.style.opacity = "0";
  setTimeout(() => { window.location.href = page; }, 500);
}
