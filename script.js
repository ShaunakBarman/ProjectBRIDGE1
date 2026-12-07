/* =========================================================
   PROJECT BRIDGE — MOBILE RESPONSIVE & CONDITIONAL LAYERS
   ========================================================= */

const SLIDE_ORDER = ["1", "2", "3", "4", "5", "6", "7", "cp1", "8", "9", "10", "11", "12", "13", "14", "cp2", "15"];

let currentSlideId = "1";
let isTransitioning = false;
let tookSkepticPath = false;
let panoramaProgress = 0;

/* =========================================================
   INITIALIZE DEVICE-BASED LAYER PLACEMENT
   ========================================================= */
function setupDeviceLayers() {
  const isMobile = window.innerWidth <= 768;
  const nightGroup = document.getElementById("nightFgGroup") || document.querySelector(".night-group");
  const dayGroup = document.getElementById("dayFgGroup") || document.querySelector(".day-group");
  const fgStage = document.getElementById("fgStage");

  if (isMobile) {
    // Mobile: trees-nearphone behind slides in bgStage
    if (fgStage) fgStage.style.display = "none";
    
    const nightBgGroup = document.querySelector(".night-group");
    const dayBgGroup = document.querySelector(".day-group");

    if (nightBgGroup && !nightBgGroup.querySelector(".bg-phone-layer")) {
      const phoneTree = document.createElement("div");
      phoneTree.className = "pano-layer bg-phone-layer";
      phoneTree.setAttribute("data-speed", "1.3");
      phoneTree.style.backgroundImage = "url('assets/trees-nearphone.png')";
      nightBgGroup.appendChild(phoneTree);
    }
    if (dayBgGroup && !dayBgGroup.querySelector(".bg-phone-layer")) {
      const phoneCloud = document.createElement("div");
      phoneCloud.className = "pano-layer bg-phone-layer";
      phoneCloud.setAttribute("data-speed", "1.3");
      phoneCloud.style.backgroundImage = "url('assets/clouds-nearphone.png')";
      dayBgGroup.appendChild(phoneCloud);
    }
  } else {
    // Desktop: trees-near in fgStage on top
    if (fgStage) fgStage.style.display = "block";
    const nightFg = document.getElementById("nightFgGroup");
    const dayFg = document.getElementById("dayFgGroup");

    if (nightFg && !nightFg.querySelector(".fg-pano-layer")) {
      nightFg.innerHTML = `<div class="pano-layer fg-pano-layer" data-speed="1.3" style="background-image: url('assets/trees-near.png');"></div>`;
    }
    if (dayFg && !dayFg.querySelector(".fg-pano-layer")) {
      dayFg.innerHTML = `<div class="pano-layer fg-pano-layer" data-speed="1.3" style="background-image: url('assets/clouds-near.png');"></div>`;
    }
  }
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
   SMOOTH PANORAMIC SCROLL
   ========================================================= */
function updatePanoramicScroll() {
  const viewportWidth = window.innerWidth;

  document.querySelectorAll(".pano-layer").forEach(layer => {
    const speed = parseFloat(layer.getAttribute("data-speed")) || 1;

    if (layer.classList.contains("fg-pano-layer") || layer.classList.contains("bg-phone-layer")) {
      const shiftPx = panoramaProgress * speed * 1800;
      layer.style.backgroundPositionX = `${-shiftPx}px`;
    } else {
      const img = layer.querySelector("img");
      const layerWidth = (img && img.offsetWidth > viewportWidth) ? img.offsetWidth : layer.offsetWidth;
      const maxScrollPx = Math.max(0, layerWidth - viewportWidth);
      const translatePx = -(panoramaProgress * speed * maxScrollPx);
      layer.style.transform = `translate3d(${translatePx}px, 0, 0)`;
    }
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

window.addEventListener("DOMContentLoaded", setupDeviceLayers);
window.addEventListener("load", updatePanoramicScroll);
window.addEventListener("resize", () => {
  setupDeviceLayers();
  updatePanoramicScroll();
});

document.querySelectorAll(".pano-layer img").forEach(img => {
  img.addEventListener("load", updatePanoramicScroll);
});

window.addEventListener("wheel", e => e.preventDefault(), { passive: false });
