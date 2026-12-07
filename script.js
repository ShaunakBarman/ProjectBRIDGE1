/* =========================================================
   PROJECT BRIDGE — 3D SLIDE & DYNAMIC LAYERS CONTROLLER
   ========================================================= */

const SLIDE_ORDER = ["1", "2", "3", "4", "5", "6", "7", "cp1", "8", "9", "10", "11", "12", "13", "14", "cp2", "15"];

let currentSlideId = "1";
let isTransitioning = false;
let tookSkepticPath = false;
let panoramaProgress = 0;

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
