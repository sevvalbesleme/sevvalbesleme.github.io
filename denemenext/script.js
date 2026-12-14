const observations = [
  {
    tag: "GÖZLEM 01", title: "Biriken su", icon: "≈",
    description: "Kaldırım kenarında biriken yağmur suyu, yayaların yolunu değiştirmesine neden oluyor.",
    meta: "Yaya erişimi · Yağış sonrası"
  },
  {
    tag: "GÖZLEM 02", title: "Değişen rota", icon: "↗",
    description: "Geçişi zorlaşan bir sokak, insanların daha uzun ve farklı bir güzergâh seçmesine yol açabiliyor.",
    meta: "Günlük hareketlilik · Alternatif rota"
  },
  {
    tag: "GÖZLEM 03", title: "Esnaf deneyimi", icon: "⌂",
    description: "Yağmurun dükkân girişine ulaştığı noktalar, iş gününü ve hazırlık rutinlerini etkileyebiliyor.",
    meta: "Yerel yaşam · İş yeri çevresi"
  }
];

const markers = [...document.querySelectorAll(".map-marker")];
let currentPlace = 0;

function showPlace(index) {
  currentPlace = (index + observations.length) % observations.length;
  const place = observations[currentPlace];
  document.getElementById("placeTag").textContent = place.tag;
  document.getElementById("cardNumber").textContent = String(currentPlace + 1).padStart(2, "0");
  document.getElementById("placeIcon").textContent = place.icon;
  document.getElementById("placeTitle").textContent = place.title;
  document.getElementById("placeDescription").textContent = place.description;
  document.getElementById("placeMeta").textContent = place.meta;
  document.getElementById("placeProgress").textContent = `${currentPlace + 1} / ${observations.length}`;
  markers.forEach((marker, i) => {
    const active = i === currentPlace;
    marker.classList.toggle("active", active);
    marker.setAttribute("aria-pressed", String(active));
  });
}

markers.forEach(marker => marker.addEventListener("click", () => showPlace(Number(marker.dataset.place))));
document.getElementById("prevPlace").addEventListener("click", () => showPlace(currentPlace - 1));
document.getElementById("nextPlace").addEventListener("click", () => showPlace(currentPlace + 1));
document.getElementById("resetMap").addEventListener("click", () => {
  showPlace(0);
  document.getElementById("mapCanvas").scrollIntoView({ behavior: "smooth", block: "center" });
  showToast("Harita başlangıç görünümüne döndü.");
});

// Mobile navigation
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
menuToggle.addEventListener("click", () => {
  const open = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Menüyü kapat" : "Menüyü aç");
});
mainNav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  mainNav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Menüyü aç");
}));

// Story search and category filtering
const storySearch = document.getElementById("storySearch");
const storyFilter = document.getElementById("storyFilter");
const storyCards = [...document.querySelectorAll(".story-card")];
const emptyState = document.getElementById("emptyState");
function filterStories() {
  const query = storySearch.value.trim().toLocaleLowerCase("tr-TR");
  const category = storyFilter.value;
  let visible = 0;
  storyCards.forEach(card => {
    const matchesText = `${card.dataset.search} ${card.textContent}`.toLocaleLowerCase("tr-TR").includes(query);
    const matchesCategory = category === "all" || card.dataset.category === category;
    const show = matchesText && matchesCategory;
    card.hidden = !show;
    if (show) visible++;
  });
  emptyState.hidden = visible !== 0;
}
storySearch.addEventListener("input", filterStories);
storyFilter.addEventListener("change", filterStories);

// Demo contribution form: no network or persistent storage.
const descriptionInput = document.querySelector('textarea[name="description"]');
const charCount = document.getElementById("charCount");
descriptionInput.addEventListener("input", () => {
  charCount.textContent = descriptionInput.value.length;
});
const form = document.getElementById("observationForm");
const feedback = document.getElementById("formFeedback");
form.addEventListener("submit", event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const title = form.elements.title.value.trim();
  feedback.textContent = `Demo gözlemin hazır: “${title}”. Bu örnek form veriyi göndermiyor.`;
  showToast("Gözlemin demo arayüzüne eklendi ✳");
  form.reset();
  charCount.textContent = "0";
});

let toastTimeout;
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("show"), 2800);
}

// Keyboard-friendly marker navigation
document.getElementById("mapCanvas").addEventListener("keydown", event => {
  if (event.key === "ArrowRight") showPlace(currentPlace + 1);
  if (event.key === "ArrowLeft") showPlace(currentPlace - 1);
});


// Animated rain canvas and scroll-linked water journey.
(() => {
  const canvas = document.getElementById("rainCanvas");
  const hero = document.querySelector(".rain-hero");
  const journey = document.querySelector(".journey-section");
  if (!canvas || !hero) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width = 0, height = 0, drops = [], frame = 0;
  const resize = () => {
    const rect = hero.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width; height = rect.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drops = Array.from({length: Math.max(28, Math.floor(width / 10))}, () => ({
      x: Math.random() * width, y: Math.random() * height,
      length: 8 + Math.random() * 15, speed: 3 + Math.random() * 5,
      opacity: .18 + Math.random() * .45
    }));
  };
  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = 1.15;
    drops.forEach(drop => {
      ctx.strokeStyle = "rgba(37,36,174," + drop.opacity + ")";
      ctx.beginPath();
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x - 3, drop.y + drop.length);
      ctx.stroke();
      drop.y += drop.speed;
      drop.x -= .45;
      if (drop.y > height || drop.x < -10) {
        drop.y = -drop.length - Math.random() * 100;
        drop.x = Math.random() * width;
      }
    });
    if (!reducedMotion) frame = requestAnimationFrame(draw);
  };
  resize();
  if (!reducedMotion) draw();
  window.addEventListener("resize", resize, {passive:true});

  let ticking = false;
  const updateScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const rect = hero.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (window.innerHeight - rect.top) / (rect.height + window.innerHeight * .65)));
      hero.style.setProperty("--rain-progress", progress.toFixed(3));
      if (journey) {
        const j = journey.getBoundingClientRect();
        const jp = Math.max(0, Math.min(1, (window.innerHeight - j.top) / (j.height + window.innerHeight)));
        journey.style.setProperty("--journey-progress", jp.toFixed(3));
      }
      ticking = false;
    });
  };
  window.addEventListener("scroll", updateScroll, {passive:true});
  updateScroll();
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && frame) cancelAnimationFrame(frame);
    else if (!document.hidden && !reducedMotion) draw();
  });
})();

 
// Interactive puddle: pointer parallax, splash ripples, and scroll-linked water rise.
(() => {
  const stage = document.getElementById("puddleStage");
  const water = document.getElementById("puddleWater");
  const hero = document.querySelector(".puddle-hero");
  const journey = document.querySelector(".journey-section");
  if (!stage || !water || !hero) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!reduceMotion && window.matchMedia("(pointer:fine)").matches) {
    stage.addEventListener("pointermove", event => {
      const rect = stage.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      water.style.setProperty("--tilt-x", (y * -5).toFixed(2) + "deg");
      water.style.setProperty("--tilt-y", (x * 6).toFixed(2) + "deg");
      water.style.transform = "rotate(-3deg) rotateX(calc(13deg + var(--tilt-x, 0deg))) rotateY(var(--tilt-y, 0deg))";
    });
    stage.addEventListener("pointerleave", () => {
      water.style.transform = "";
    });
  }

  stage.addEventListener("pointerdown", event => {
    const rect = water.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    const ripple = document.createElement("span");
    ripple.className = "puddle-ring user-ripple";
    ripple.style.setProperty("--rx", x + "%");
    ripple.style.setProperty("--ry", y + "%");
    ripple.style.setProperty("--rw", "18%");
    ripple.style.setProperty("--rh", "22%");
    ripple.style.animationDuration = "1.8s";
    water.appendChild(ripple);
    window.setTimeout(() => ripple.remove(), 1900);
  });

  let scheduled = false;
  const syncWater = () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      const heroRect = hero.getBoundingClientRect();
      const heroProgress = Math.max(0, Math.min(1, (window.innerHeight - heroRect.top) / (heroRect.height + window.innerHeight * .7)));
      hero.style.setProperty("--puddle-scroll", heroProgress.toFixed(3));
      const stageProgress = Math.max(0, Math.min(1, (window.innerHeight - heroRect.top) / (heroRect.height + window.innerHeight)));
      water.style.setProperty("--water-rise", stageProgress.toFixed(3));
      if (journey) {
        const rect = journey.getBoundingClientRect();
        const progress = Math.max(0, Math.min(1, (window.innerHeight - rect.top) / (rect.height + window.innerHeight * .5)));
        journey.style.setProperty("--journey-progress", progress.toFixed(3));
      }
      scheduled = false;
    });
  };
  window.addEventListener("scroll", syncWater, {passive:true});
  window.addEventListener("resize", syncWater, {passive:true});
  syncWater();
})();


// Opt-in ambient rainfall sound. Audio is generated locally; no recording or request is needed.
(() => {
  const toggle = document.getElementById("rainSoundToggle");
  if (!toggle) return;
  let audioContext = null;
  let rainNodes = [];
  let active = false;

  const makeNoise = (context, seconds, color) => {
    const length = Math.floor(context.sampleRate * seconds);
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      if (color === "brown") {
        last = (last + 0.018 * white) / 1.018;
        data[i] = last * 3.5;
      } else {
        data[i] = white;
      }
    }
    return buffer;
  };

  const startRain = async () => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      toggle.querySelector(".sound-label").textContent = "AUDIO UNAVAILABLE";
      return;
    }
    audioContext = audioContext || new AudioCtx();
    await audioContext.resume();

    const master = audioContext.createGain();
    master.gain.value = 0.0001;
    master.connect(audioContext.destination);
    const fade = master.gain;
    fade.setTargetAtTime(0.22, audioContext.currentTime, 0.7);

    const softRain = audioContext.createBufferSource();
    softRain.buffer = makeNoise(audioContext, 3, "white");
    softRain.loop = true;
    const softHigh = audioContext.createBiquadFilter();
    softHigh.type = "highpass";
    softHigh.frequency.value = 520;
    const softLow = audioContext.createBiquadFilter();
    softLow.type = "lowpass";
    softLow.frequency.value = 5200;
    const softGain = audioContext.createGain();
    softGain.gain.value = 0.18;
    softRain.connect(softHigh).connect(softLow).connect(softGain).connect(master);
    softRain.start();

    const distantRain = audioContext.createBufferSource();
    distantRain.buffer = makeNoise(audioContext, 4, "brown");
    distantRain.loop = true;
    const distantFilter = audioContext.createBiquadFilter();
    distantFilter.type = "lowpass";
    distantFilter.frequency.value = 380;
    const distantGain = audioContext.createGain();
    distantGain.gain.value = 0.48;
    distantRain.connect(distantFilter).connect(distantGain).connect(master);
    distantRain.start();

    rainNodes = [softRain, distantRain, master];
    active = true;
    toggle.setAttribute("aria-pressed", "true");
    toggle.setAttribute("aria-label", "Yağmur sesini kapat");
    toggle.querySelector(".sound-label").textContent = "SOUND ON";
  };

  const stopRain = () => {
    if (!audioContext || !active) return;
    const master = rainNodes[2];
    const sourcesToStop = rainNodes.slice(0, 2);
    master.gain.setTargetAtTime(0.0001, audioContext.currentTime, 0.18);
    window.setTimeout(() => {
      sourcesToStop.forEach(node => { try { node.stop(); } catch (_) {} });
      try { master.disconnect(); } catch (_) {}
    }, 900);
    active = false;
    toggle.setAttribute("aria-pressed", "false");
    toggle.setAttribute("aria-label", "Yağmur sesini aç");
    toggle.querySelector(".sound-label").textContent = "SOUND OFF";
  };

  toggle.addEventListener("click", async () => {
    if (active) {
      stopRain();
      return;
    }
    try {
      await startRain();
    } catch (error) {
      toggle.querySelector(".sound-label").textContent = "TRY AGAIN";
      toggle.setAttribute("aria-pressed", "false");
    }
  });
})();
