/* =========================================================
   PROJECT BRIDGE — ZERO-HUD PANORAMIC & BRANCHING ENGINE
   ========================================================= */

const SLIDE_ORDER = ["1", "2", "3", "4", "5", "6", "7", "cp1", "8", "9", "10", "11", "12", "13", "14", "cp2", "15"];

let currentSlideId = "1";
let isTransitioning = false;
let tookSkepticPath = false;
let panoramaOffset = 0;

/* =========================================================
   3D CARD TRANSITION + 3312x1080 PANORAMIC GLIDE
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
  const stepDelta = nextIdx - prevIdx;

  // Randomized Left/Right 3D exit for outgoing card
  const randomDir = Math.random() < 0.5 ? -1 : 1;
  const exitX = randomDir * 165;
  const exitRotY = randomDir * 55;
  const exitRotZ = randomDir * 25;

  currentEl.classList.remove("active");
  currentEl.style.transform = `translateX(${exitX}vw) translateZ(-1300px) rotateY(${exitRotY}deg) rotateZ(${exitRotZ}deg) scale(0.32)`;
  currentEl.style.opacity = "0";
  currentEl.style.filter = "blur(18px)";

  // Incoming card glides smoothly from foreground depth
  nextEl.style.transform = "translateZ(0px) scale(1) rotateX(0deg) rotateY(0deg) rotateZ(0deg) translateX(0px)";
  nextEl.style.opacity = "1";
  nextEl.style.filter = "blur(0px)";
  nextEl.classList.add("active");

  currentSlideId = targetStr;
  updatePanoramicParallax(stepDelta);

  setTimeout(() => {
    currentEl.style.transform = "";
    currentEl.style.opacity = "";
    currentEl.style.filter = "";
    isTransitioning = false;
  }, 4500);
}

function updatePanoramicParallax(stepDelta) {
  panoramaOffset = Math.max(0, Math.min(1, panoramaOffset + stepDelta * 0.08));

  document.querySelectorAll(".pano-layer").forEach(layer => {
    const speed = parseFloat(layer.getAttribute("data-speed"));
    const shiftPercent = -(panoramaOffset * speed * 100);
    layer.style.transform = `translate3d(${shiftPercent}%, 0, 0)`;
  });
}

/* =========================================================
   CHECKPOINT 1 ROUTING (NO LOGGING)
   ========================================================= */
function handleCheckpoint1(trusted) {
  if (trusted) {
    tookSkepticPath = false;
    goToSlide(12); // Skip proof slides 8-11 and jump to Hardware Kit
  } else {
    tookSkepticPath = true;
    goToSlide(8);  // Route through 4 proof slides (8, 9, 10, 11)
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
});

function resetJourney() {
  tookSkepticPath = false;
  panoramaOffset = 0;
  updatePanoramicParallax(0);
  goToSlide(1);
}

// Lock wheel scrolling to preserve 3D stage
window.addEventListener("wheel", e => e.preventDefault(), { passive: false });
