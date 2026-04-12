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

const nameInput = document.querySelector(".small-input");
const ctaBtn = document.getElementById("ctaBtn");
nameInput.addEventListener("input", () => {
  ctaBtn.disabled = nameInput.value.trim() === "";
});

ctaBtn.addEventListener("click", () => {
  const selectedInterests = [];
  document.querySelectorAll(".field .grid.two .tag.active").forEach(tag => {
    selectedInterests.push(tag.textContent.trim());
  });

  const selectedEventTypes = [];
  document.querySelectorAll(".field .grid.two:last-of-type .tag.active").forEach(tag => {
    selectedEventTypes.push(tag.textContent.trim());
  });

  const priceBtn = document.querySelector(".price.active span");
  const price = priceBtn ? priceBtn.textContent.trim() : "No Preference";
  const distance = document.getElementById("distRange").value;
  const name = document.querySelector(".small-input").value.trim();
  const groupBtn = document.querySelector(".grid.three .option.active");
  const group = groupBtn ? groupBtn.textContent.trim() : "Solo";
  const settingBtn = document.querySelector(".env .grid.two .option.active");
  const setting = settingBtn ? settingBtn.textContent.trim() : "";

  localStorage.setItem("userPreferences", JSON.stringify({
    name, group, interests: selectedInterests,
    eventTypes: selectedEventTypes, price, distance, setting
  }));

  document.body.style.transition = "opacity 0.5s ease";
  document.body.style.opacity = "0";
  setTimeout(() => { window.location.href = "discover/discover.html"; }, 500);
});
