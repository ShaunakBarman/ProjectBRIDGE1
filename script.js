/* =========================================================
   PROJECT BRIDGE — FOREGROUND TREE WIPE & FULL-PAN ENGINE
   ========================================================= */

const SLIDE_ORDER = ["1", "2", "3", "4", "5", "6", "7", "cp1", "8", "9", "10", "11", "12", "13", "14", "cp2", "15"];

let currentSlideId = "1";
let isTransitioning = false;
let tookSkepticPath = false;
let panoramaProgress = 0; // Normalized 0.0 (start of image) to 1.0 (exact right edge of image)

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
  const isMovingForward = nextIdx > prevIdx;

  // Outgoing card ALWAYS exits to the LEFT into 3D depth
  currentEl.classList.remove("active");
  currentEl.style.transform = "translateX(-140vw) translateZ(-900px) rotateY(45deg) rotateZ(-12deg) scale(0.45)";
  currentEl.style.opacity = "0";
  currentEl.style.filter = "blur(14px)";

  // Position incoming card off-screen to the RIGHT before animating in
  nextEl.style.transition = "none";
  nextEl.style.transform = "translateX(135vw) translateZ(-600px) rotateY(-35deg) scale(0.75)";
  nextEl.style.opacity = "0";
  nextEl.style.filter = "blur(12px)";

  // Force reflow so browser registers the right-side starting point
  void nextEl.offsetWidth;

  // Smoothly glide incoming card from RIGHT into center screen
  nextEl.style.transition = "";
  nextEl.style.transform = "translateX(0px) translateZ(0px) rotateY(0deg) rotateZ(0deg) scale(1)";
  nextEl.style.opacity = "1";
  nextEl.style.filter = "blur(0px)";
  nextEl.classList.add("active");

  currentSlideId = targetStr;

  // Advance or rewind panorama across full actual image width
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
   DYNAMIC END-OF-IMAGE PANORAMIC SCROLL (NO 3312px LIMIT)
   ========================================================= */
/* REPLACE updatePanoramicScroll IN script.js WITH THIS */
function updatePanoramicScroll() {
  const viewportWidth = window.innerWidth;

  document.querySelectorAll(".pano-layer").forEach(layer => {
    const speed = parseFloat(layer.getAttribute("data-speed")) || 1;

    // If it's a repeating background layer (like trees-near / clouds-near), loop via background-position-X
    if (layer.style.backgroundImage) {
      const shiftPx = panoramaProgress * speed * 2400; // Multiplier controls pan speed
      layer.style.backgroundPositionX = `${-shiftPx}px`;
    } else {
      // Standard panoramic image scrolling
      const img = layer.querySelector("img");
      const layerWidth = (img && img.offsetWidth > viewportWidth) ? img.offsetWidth : layer.offsetWidth;
      const maxScrollPx = Math.max(0, layerWidth - viewportWidth);
      const effectiveProgress = Math.min(1, panoramaProgress * (0.4 + speed * 0.6));
      const translatePx = -(effectiveProgress * maxScrollPx);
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

// Recalculate panoramic boundaries once images finish loading or window resizes
window.addEventListener("load", updatePanoramicScroll);
window.addEventListener("resize", updatePanoramicScroll);
document.querySelectorAll(".pano-layer img").forEach(img => {
  img.addEventListener("load", updatePanoramicScroll);
});

// Lock wheel scrolling to preserve 3D stage
window.addEventListener("wheel", e => e.preventDefault(), { passive: false });
