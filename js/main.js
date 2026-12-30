const intro = document.getElementById("intro");
const page = document.getElementById("page");
const openBtn = document.getElementById("openBtn");
const envelope = document.getElementById("envelope");
const againBtn = document.getElementById("againBtn");
const snowCanvas = document.getElementById("snow");
const fireCanvas = document.getElementById("fireworks");
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCap = document.getElementById("lightboxCap");
const lightboxClose = document.getElementById("lightboxClose");
const dots = [...document.querySelectorAll(".dots a")];

const snowCtx = snowCanvas.getContext("2d");
const fireCtx = fireCanvas.getContext("2d");

let snowflakes = [];
let particles = [];
let rockets = [];
let opened = false;

function resize() {
  snowCanvas.width = fireCanvas.width = window.innerWidth;
  snowCanvas.height = fireCanvas.height = window.innerHeight;
}

function makeSnow() {
  snowflakes = Array.from({ length: Math.min(160, Math.floor(window.innerWidth / 7)) }, () => ({
    x: Math.random() * snowCanvas.width,
    y: Math.random() * snowCanvas.height,
    r: Math.random() * 2.6 + 0.5,
    s: Math.random() * 1.15 + 0.3,
    a: Math.random() * Math.PI * 2,
    hue: Math.random() > 0.7 ? "rgba(255,143,184,0.9)" : "rgba(255, 230, 238, 0.88)",
  }));
}

function drawSnow() {
  snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
  snowflakes.forEach((flake) => {
    flake.y += flake.s;
    flake.x += Math.sin(flake.a) * 0.45;
    flake.a += 0.012;
    if (flake.y > snowCanvas.height) {
      flake.y = -4;
      flake.x = Math.random() * snowCanvas.width;
    }
    snowCtx.fillStyle = flake.hue;
    snowCtx.beginPath();
    snowCtx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
    snowCtx.fill();
  });
}

function launchRocket() {
  rockets.push({
    x: Math.random() * fireCanvas.width * 0.8 + fireCanvas.width * 0.1,
    y: fireCanvas.height,
    vx: (Math.random() - 0.5) * 1.6,
    vy: -(Math.random() * 4.2 + 8.2),
    trail: [],
    color: Math.random() > 0.5 ? "#ff4d8d" : "#ff2a4d",
  });
}

function explode(x, y, color) {
  const count = 52 + Math.floor(Math.random() * 28);
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count;
    const speed = Math.random() * 3.8 + 1.5;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      color: Math.random() > 0.35 ? color : "#ffd6e6",
    });
  }
}

function drawFireworks() {
  fireCtx.clearRect(0, 0, fireCanvas.width, fireCanvas.height);

  rockets = rockets.filter((rocket) => {
    rocket.x += rocket.vx;
    rocket.y += rocket.vy;
    rocket.vy += 0.045;
    rocket.trail.push({ x: rocket.x, y: rocket.y });
    if (rocket.trail.length > 10) rocket.trail.shift();
    rocket.trail.forEach((point, index) => {
      fireCtx.globalAlpha = index / rocket.trail.length;
      fireCtx.fillStyle = rocket.color;
      fireCtx.beginPath();
      fireCtx.arc(point.x, point.y, 1.6, 0, Math.PI * 2);
      fireCtx.fill();
    });
    fireCtx.globalAlpha = 1;
    if (rocket.vy >= -1.2) {
      explode(rocket.x, rocket.y, rocket.color);
      return false;
    }
    return rocket.y > 0;
  });

  particles = particles.filter((p) => p.life > 0);
  particles.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.03;
    p.vx *= 0.99;
    p.life -= 0.012;
    fireCtx.globalAlpha = Math.max(p.life, 0);
    fireCtx.fillStyle = p.color;
    fireCtx.beginPath();
    fireCtx.arc(p.x, p.y, 2.1, 0, Math.PI * 2);
    fireCtx.fill();
  });
  fireCtx.globalAlpha = 1;
}

function burstShow(times = 8) {
  for (let i = 0; i < times; i += 1) {
    setTimeout(launchRocket, i * 180);
  }
}

function spawnHeart() {
  const heart = document.createElement("span");
  heart.className = "heart-float";
  heart.textContent = "❤";
  heart.style.left = `${Math.random() * 100}vw`;
  heart.style.bottom = "-20px";
  heart.style.animationDuration = `${4 + Math.random() * 2}s`;
  document.body.appendChild(heart);
  setTimeout(() => heart.remove(), 6000);
}

function loop() {
  drawSnow();
  drawFireworks();
  requestAnimationFrame(loop);
}

function updateCountdown() {
  const now = new Date();
  let nextYear = new Date(now.getFullYear(), 0, 1, 1, 0, 0);
  if (now >= nextYear) nextYear = new Date(now.getFullYear() + 1, 0, 1, 1, 0, 0);
  const diff = Math.max(0, nextYear - now);
  document.getElementById("cdDays").textContent = String(Math.floor(diff / 86400000)).padStart(2, "0");
  document.getElementById("cdHours").textContent = String(Math.floor((diff % 86400000) / 3600000)).padStart(2, "0");
  document.getElementById("cdMins").textContent = String(Math.floor((diff % 3600000) / 60000)).padStart(2, "0");
  document.getElementById("cdSecs").textContent = String(Math.floor((diff % 60000) / 1000)).padStart(2, "0");
}

function openGreeting() {
  if (opened) return;
  opened = true;
  envelope.classList.add("open");
  burstShow(12);
  spawnHeart();
  setTimeout(() => {
    intro.style.transition = "opacity 0.7s ease";
    intro.style.opacity = "0";
    setTimeout(() => {
      intro.hidden = true;
      page.hidden = false;
      observeReveals();
      burstShow(14);
      window.scrollTo(0, 0);
    }, 700);
  }, 700);
}

function observeReveals() {
  const items = document.querySelectorAll(".reveal");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("visible");
      });
    },
    { threshold: 0.16 }
  );
  items.forEach((item) => observer.observe(item));

  const sections = [...document.querySelectorAll("#hero, #letter, #photos, #wishes, #finale")];
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        dots.forEach((dot) => dot.classList.toggle("is-active", dot.getAttribute("href") === `#${entry.target.id}`));
      });
    },
    { threshold: 0.45 }
  );
  sections.forEach((section) => spy.observe(section));
}

function openLightbox(img, caption) {
  lightboxImg.src = img.src;
  lightboxImg.alt = img.alt;
  lightboxCap.textContent = caption;
  lightbox.hidden = false;
}

function closeLightbox() {
  lightbox.hidden = true;
}

openBtn.addEventListener("click", openGreeting);
envelope.addEventListener("click", openGreeting);
againBtn.addEventListener("click", () => {
  burstShow(16);
  spawnHeart();
});
lightboxClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});

document.querySelectorAll(".memory, .feature-shot").forEach((card) => {
  card.addEventListener("click", () => {
    openLightbox(card.querySelector("img"), card.querySelector("figcaption").innerText);
  });

  card.addEventListener("pointermove", (event) => {
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 10).toFixed(2)}deg)`;
  });

  card.addEventListener("pointerleave", () => {
    card.style.transform = "";
  });
});

document.addEventListener("pointermove", (event) => {
  if (Math.random() > 0.84) {
    const spark = document.createElement("span");
    spark.className = "spark";
    spark.style.left = `${event.clientX}px`;
    spark.style.top = `${event.clientY}px`;
    document.body.appendChild(spark);
    setTimeout(() => spark.remove(), 700);
  }
});

window.addEventListener("resize", () => {
  resize();
  makeSnow();
});

resize();
makeSnow();
loop();
updateCountdown();
setInterval(updateCountdown, 1000);
setInterval(() => {
  if (!opened) return;
  launchRocket();
  if (Math.random() > 0.55) spawnHeart();
}, 1500);
