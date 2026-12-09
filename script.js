/* =========================================================
   PROJECT BRIDGE — 3D SLIDE & DYNAMIC LAYERS CONTROLLER
   ========================================================= */

const SLIDE_ORDER = ["1", "2", "3", "4", "5", "6", "7", "cp1", "8", "9", "10", "11", "12", "13", "14", "cp2", "15"];

let currentSlideId = "1";
let isTransitioning = false;
let tookSkepticPath = false;
let panoramaProgress = 0;

const SLIDE_EXPLORATIONS = {
  "4": {
    image: "assets/field-sensor.svg",
    alt: "Illustration of a field sensor measuring conditions near crops",
    items: [
      ["Why broad forecasts miss details", "Weather can vary across nearby farms. A reading taken at the field helps explain the conditions behind a farmer's next decision."],
      ["Why lenders care", "Local observations can give farmers and lenders a shared picture of weather-related risk at the farm, rather than relying only on regional assumptions."]
    ]
  },
  "5": {
    image: "assets/impact-chain.svg",
    alt: "Illustration linking weather alerts to farm decisions and harvest protection",
    items: [
      ["Lost income", "When a crop fails, the income disappears even though planting and input costs have already been paid."],
      ["Debt continues", "The project explores bundling monitoring with an existing agricultural loan, avoiding a separate large upfront purchase for the farmer."],
      ["Earlier decisions matter", "A warning cannot remove hardship, but extra time to respond can help farmers protect crops and avoid some preventable losses."],
      ["What BRIDGE can do", "The goal is to support better-informed decisions—not to promise a harvest or eliminate every cause of crop loss."]
    ]
  },
  "6": {
    image: "assets/impact-chain.svg",
    alt: "Illustration showing how early information can support farm decisions",
    items: [
      ["India (2020)", "This figure is included to show the human stakes of agricultural hardship, but it reflects one country and year and should be interpreted in that context."],
      ["England & Wales", "This count covers a different place and time period from the other figures, so it should be read in its own context."],
      ["United States (CDC 2021)", "This is a rate per 100,000 working men in several occupations, not a raw count. It is not directly comparable to the country totals shown alongside it."]
    ]
  },
  "7": {
    image: "assets/field-sensor.svg",
    alt: "Illustration of a sensor measuring weather directly in a farm field",
    items: [
      ["0–5 km: direct measurement", "A sensor reports conditions where it is installed. It can provide a useful local reference for nearby fields, not a guarantee that every plot is identical."],
      ["5–15 km: local variation", "Terrain, soil, and microclimates can change conditions over short distances. Measurements from nearby locations help reveal that variation."],
      ["Beyond 15 km: broader estimates", "Satellite and regional products cover wide areas, but they do not replace measurements taken directly at crop and soil level."]
    ]
  },
  "8": {
    image: "assets/field-sensor.svg",
    alt: "Illustration comparing regional weather information with a field sensor",
    items: [
      ["Cost and coverage", "BRIDGE's design goal is to make local observations affordable enough to deploy closer to the farms that need them."],
      ["Clouds versus ground conditions", "A ground station measures conditions at its location, while satellite observations need interpretation to estimate what is happening beneath clouds and crops."],
      ["Timeliness", "Frequent local readings can help people react sooner to changing conditions, especially when weather changes quickly."]
    ]
  },
  "9": {
    image: "assets/business-loop.svg",
    alt: "Illustration of a connected network of local weather stations",
    items: [
      ["India estimate", "This scenario assumes one station per 40 km grid cell and uses the listed unit prices. Actual costs depend on site selection, installation, and maintenance."],
      ["Africa estimate", "The same grid and unit-cost assumptions are applied here. Treat these numbers as a scale comparison, not a procurement quote."],
      ["World estimate", "The global total illustrates how quickly traditional infrastructure costs can grow with coverage. It does not include every operating or deployment cost."]
    ]
  },
  "10": {
    image: "assets/field-sensor.svg",
    alt: "Illustration of soil and weather measurements taken in a farm field",
    items: [
      ["Soil readiness", "Soil moisture and temperature at root level can add useful context to planting decisions that a broad forecast alone cannot provide."],
      ["Fertilizer timing", "Rain and wind observations can help farmers consider whether conditions are suitable before applying inputs."],
      ["Frost and heat", "Measurements closer to the crop can reveal local temperature and humidity changes that district-level averages may smooth over."],
      ["Was it rain or only clouds?", "A rain sensor can confirm precipitation at the station's location, giving farmers a local observation to compare with a forecast."]
    ]
  },
  "11": {
    image: "assets/business-loop.svg",
    alt: "Illustration connecting sensor design, farmer access, and lender incentives",
    items: [
      ["Root-zone physics", "Direct contact with soil provides a measurement at the crop's root zone, rather than inferring soil conditions from a distant observation."],
      ["Simple access", "The system is designed around local cues so that a farmer does not need a smartphone app or a continuous data connection to understand an alert."],
      ["Off-grid operation", "Solar power is intended to keep the unit useful in places where reliable grid electricity is not available."],
      ["Aligned incentives", "The proposed bank partnership connects farm resilience with lender risk, giving both sides a reason to support deployment."]
    ]
  },
  "12": {
    image: "assets/hardware-kit.svg",
    alt: "Illustration of the BRIDGE weather station's controller, solar panel, and sensors",
    items: [
      ["Micro:bit controller", "The controller gathers readings from connected sensors and supports simple on-device feedback."],
      ["Solar panel", "Solar power is intended to keep the field unit running away from the electrical grid."],
      ["Anemometer", "This component measures wind speed, which can help identify conditions that may affect crops or field work."],
      ["Lightning sensor", "A lightning sensor adds a signal for nearby storm activity to the unit's local weather picture."],
      ["Soil probe", "The probe is intended to measure conditions below the surface, where roots and seeds are affected."],
      ["Barometric pressure sensor", "Pressure readings add another indicator of changing weather conditions."],
      ["Air humidity sensor", "Humidity readings help describe the air around the station and crops."],
      ["Estimated unit cost", "The listed total is a mass-production estimate for the components shown; actual build and deployment costs may differ."]
    ]
  },
  "13": {
    image: "assets/business-loop.svg",
    alt: "Illustration of the proposed bank, farmer, and BRIDGE team partnership",
    items: [
      ["Partner bank", "A lender could bundle a unit with an agricultural loan to support borrowers and gain more visibility into weather-related risk."],
      ["Smallholder farmer", "The model aims to make the hardware available without adding a separate upfront cost at the point of receiving a loan."],
      ["Team BRIDGE", "The team proposes selling units through regional bank partnerships, with repeat orders supporting wider deployment."]
    ]
  },
  "14": {
    image: "assets/impact-chain.svg",
    alt: "Illustration linking local observations to decisions and crop protection",
    items: [
      ["Know before you act", "Frequent monitoring is most useful when an alert arrives early enough for someone to respond."],
      ["Make better decisions", "The project aims to translate measurements into practical choices such as when to plant, irrigate, or delay fertilizer."],
      ["Improve farm returns", "Using inputs at a better time may reduce waste and help protect yields, supporting more predictable farm income."],
      ["Reduce avoidable losses", "Early notice of severe weather gives farmers a chance to take protective steps where those steps are available."]
    ]
  }
};

function openExploration(title, detail, imageSrc, imageAlt, imagePosition) {
  const dialog = document.getElementById("exploreDialog");
  const image = document.getElementById("exploreImage");
  if (!dialog || !image) return;

  document.getElementById("exploreTitle").textContent = title;
  document.getElementById("exploreDetail").textContent = detail;
  image.src = imageSrc;
  image.alt = imageAlt;
  image.style.objectPosition = imagePosition || "center";
  dialog.showModal();
}

function setupExploration() {
  const targets = ".panel-box, .stat-box, .compare-row:not(.header-row), .specs-list > div, .bullet-list li";

  document.querySelectorAll(".card-3d[data-slide]").forEach(slide => {
    const exploration = SLIDE_EXPLORATIONS[slide.dataset.slide];
    if (!exploration) return;

    slide.querySelectorAll(targets).forEach((card, index) => {
      const item = exploration.items[index];
      if (!item) return;

      const button = document.createElement("button");
      button.type = "button";
      button.className = "explore-trigger";
      button.textContent = "Tap to explore";
      button.setAttribute("aria-label", `Explore: ${item[0]}`);
      button.setAttribute("aria-haspopup", "dialog");
      button.addEventListener("click", () => {
        openExploration(item[0], item[1], exploration.image, exploration.alt);
      });
      card.appendChild(button);
    });
  });

  document.querySelectorAll("[data-explore-title]").forEach(button => {
    button.setAttribute("aria-haspopup", "dialog");
    button.addEventListener("click", () => {
      openExploration(
        button.dataset.exploreTitle,
        button.dataset.exploreDetail,
        button.dataset.exploreImage,
        button.dataset.exploreAlt,
        button.dataset.explorePosition
      );
    });
  });
}

setupExploration();

/* =========================================================
   MOBILE VS. LAPTOP LAYER SETUP
   ========================================================= */
function setupDeviceLayers() {
  const isMobile = window.innerWidth <= 768;
  const fgStage = document.querySelector(".sliding-foreground-stage");
  const nightGroup = document.querySelector(".night-group");
  const dayGroup = document.querySelector(".day-group");

  if (isMobile) {
    // Hide the laptop wipe transition element on phones
    if (fgStage) fgStage.style.display = "none";

    // Add trees-nearphone & clouds-nearphone as moving panoramic layers behind slides
    if (nightGroup && !nightGroup.querySelector(".mobile-bg-near")) {
      const el = document.createElement("div");
      el.className = "pano-layer mobile-bg-near";
      el.setAttribute("data-speed", "1.0");
      el.innerHTML = `<img src="assets/trees-nearphone.png" alt="" onerror="this.style.display='none'" />`;
      nightGroup.appendChild(el);
    }
    if (dayGroup && !dayGroup.querySelector(".mobile-bg-near")) {
      const el = document.createElement("div");
      el.className = "pano-layer mobile-bg-near";
      el.setAttribute("data-speed", "1.0");
      el.innerHTML = `<img src="assets/clouds-nearphone.png" alt="" onerror="this.style.display='none'" />`;
      dayGroup.appendChild(el);
    }
  } else {
    // Show the wiping tree transition on laptops/desktops
    if (fgStage) fgStage.style.display = "block";
    document.querySelectorAll(".mobile-bg-near").forEach(el => el.remove());
  }
}

window.addEventListener("DOMContentLoaded", setupDeviceLayers);
window.addEventListener("resize", setupDeviceLayers);

/* =========================================================
   TRIGGER TREE WIPE ON EVERY SLIDE TRANSITION (LAPTOP ONLY)
   ========================================================= */
function triggerTreeWipe() {
  if (window.innerWidth <= 768) return; // Disabled on mobile
  const trunk = document.getElementById("slidingTrunk");
  if (!trunk) return;

  trunk.classList.remove("wipe-active");
  void trunk.offsetWidth; // Force reflow so animation replays every click
  trunk.classList.add("wipe-active");
}

/* =========================================================
   3D SLIDE TRANSITION (EXIT LEFT / ENTER FROM RIGHT)
   ========================================================= */
function goToSlide(targetId) {
  const targetStr = String(targetId);
  if (isTransitioning || targetStr === currentSlideId) return;

  const currentEl = document.querySelector(`.card-3d[data-slide="${currentSlideId}"]`);
  const nextEl = document.querySelector(`.card-3d[data-slide="${targetStr}"]`);
  if (!currentEl || !nextEl) return;

  isTransitioning = true;

  // Trigger the full-height foreground tree/cloud wipe on laptop
  triggerTreeWipe();

  const prevIdx = SLIDE_ORDER.indexOf(currentSlideId);
  const nextIdx = SLIDE_ORDER.indexOf(targetStr);

  // Outgoing card exits left
  currentEl.classList.remove("active");
  currentEl.style.transform = "translateX(-140vw) translateZ(-900px) rotateY(45deg) rotateZ(-12deg) scale(0.45)";
  currentEl.style.opacity = "0";
  currentEl.style.filter = "blur(14px)";

  // Incoming card starts from right
  nextEl.style.transition = "none";
  nextEl.style.transform = "translateX(135vw) translateZ(-600px) rotateY(-35deg) scale(0.75)";
  nextEl.style.opacity = "0";
  nextEl.style.filter = "blur(12px)";

  void nextEl.offsetWidth;

  nextEl.style.transition = "";
  nextEl.style.transform = "translateX(0px) translateZ(0px) rotateY(0deg) rotateZ(0deg) scale(1)";
  nextEl.style.opacity = "1";
  nextEl.style.filter = "blur(0px)";
  nextEl.classList.add("active");

  currentSlideId = targetStr;

  const stepFraction = (nextIdx - prevIdx) / (SLIDE_ORDER.length - 1);
  panoramaProgress = Math.max(0, Math.min(1, panoramaProgress + stepFraction));
  updatePanoramicScroll();

  setTimeout(() => {
    currentEl.style.transform = "";
    currentEl.style.opacity = "";
    currentEl.style.filter = "";
    isTransitioning = false;
  }, 4200);
}

/* =========================================================
   SYNCHRONIZED PANORAMIC SCROLL FOR ALL LAYERS
   ========================================================= */
function updatePanoramicScroll() {
  const viewportWidth = window.innerWidth;

  document.querySelectorAll(".pano-layer").forEach(layer => {
    const speed = parseFloat(layer.getAttribute("data-speed")) || 1;
    const img = layer.querySelector("img");
    const layerWidth = (img && img.offsetWidth > viewportWidth) ? img.offsetWidth : layer.offsetWidth;
    const maxScrollPx = Math.max(0, layerWidth - viewportWidth);
    const translatePx = -(panoramaProgress * speed * maxScrollPx);
    layer.style.transform = `translate3d(${translatePx}px, 0, 0)`;
  });
}

/* =========================================================
   CHECKPOINT 1 ROUTING
   ========================================================= */
function handleCheckpoint1(trusted) {
  if (trusted) {
    tookSkepticPath = false;
    goToSlide(12);
  } else {
    tookSkepticPath = true;
    goToSlide(8);
  }
}

function goBackFromHardware() {
  if (tookSkepticPath) {
    goToSlide(11);
  } else {
    goToSlide("cp1");
  }
}

/* =========================================================
   ATMOSPHERE TOGGLE & RESTART
   ========================================================= */
document.getElementById("themeToggle").addEventListener("click", () => {
  const html = document.documentElement;
  const isNight = html.getAttribute("data-theme") === "night";
  if (isNight) {
    html.setAttribute("data-theme", "day");
    document.getElementById("themeIcon").textContent = "☀️";
  } else {
    html.setAttribute("data-theme", "night");
    document.getElementById("themeIcon").textContent = "🌙";
  }
  updatePanoramicScroll();
});

function resetJourney() {
  tookSkepticPath = false;
  panoramaProgress = 0;
  updatePanoramicScroll();
  goToSlide(1);
}

window.addEventListener("load", updatePanoramicScroll);
window.addEventListener("resize", () => {
  setupDeviceLayers();
  updatePanoramicScroll();
});
document.querySelectorAll(".pano-layer img").forEach(img => {
  img.addEventListener("load", updatePanoramicScroll);
});

window.addEventListener("wheel", e => e.preventDefault(), { passive: false });
