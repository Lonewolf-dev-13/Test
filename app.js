const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Pointer parallax for landscape scene layers
const layers = Array.from(document.querySelectorAll(".scene__layer[data-depth]"));
if (!reduceMotion && layers.length) {
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let rafId = 0;

  const tick = () => {
    currentX += (targetX - currentX) * 0.075;
    currentY += (targetY - currentY) * 0.075;
    for (const layer of layers) {
      const depth = Number(layer.dataset.depth || 0);
      const x = currentX * depth * 180;
      const y = currentY * depth * 90;
      layer.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    }
    if (Math.abs(targetX - currentX) > 0.001 || Math.abs(targetY - currentY) > 0.001) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = 0;
    }
  };

  window.addEventListener("pointermove", (event) => {
    targetX = event.clientX / window.innerWidth - 0.5;
    targetY = event.clientY / window.innerHeight - 0.5;
    if (!rafId) rafId = requestAnimationFrame(tick);
  }, { passive: true });
}

// Gentle periodic blink for hero character
const charLayer = document.querySelector(".scene__layer--char");
if (!reduceMotion && charLayer) {
  setInterval(() => {
    charLayer.classList.add("is-blinking");
    setTimeout(() => charLayer.classList.remove("is-blinking"), 220);
  }, 4600);
}

// Section reveal on scroll
const revealItems = document.querySelectorAll("[data-reveal]");
if (!reduceMotion && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.12 });

  revealItems.forEach((el) => observer.observe(el));
} else {
  revealItems.forEach((el) => el.classList.add("is-visible"));
}

// Mobile navigation drawer
const burger = document.querySelector(".burger");
const drawer = document.getElementById("mobile-menu");

if (burger && drawer) {
  const setOpen = (open) => {
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    drawer.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
  };

  burger.addEventListener("click", () => {
    const isOpen = burger.getAttribute("aria-expanded") === "true";
    setOpen(!isOpen);
  });

  drawer.querySelectorAll("[data-drawer-close]").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !drawer.hidden) setOpen(false);
  });
}

// One-click email copy
const copyBtn = document.querySelector("[data-copy-email]");
if (copyBtn) {
  const label = copyBtn.querySelector("span");
  const originalText = label ? label.textContent : "Copy Email";
  copyBtn.addEventListener("click", async () => {
    const email = copyBtn.getAttribute("data-copy-email") || "";
    try {
      await navigator.clipboard.writeText(email);
      if (label) label.textContent = "Copied!";
      setTimeout(() => {
        if (label) label.textContent = originalText;
      }, 2000);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  });
}
