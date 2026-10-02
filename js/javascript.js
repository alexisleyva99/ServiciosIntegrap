document.addEventListener("DOMContentLoaded", () => {
  // --- Configuración -------------------------------------------------------
  const CURTAIN_DELAY = 1000;        // espera antes de levantar el telón (ms)
  const CURTAIN_TRANSITION = 1200;   // debe coincidir con la transición en CSS (.curtain)
  const HEADER_DELAY = 2000;         // cuándo aparece el header (ms)
  const HERO_INTERVAL = 5000;        // cambio de imagen del hero (ms)
  const DESKTOP_QUERY = "(min-width: 1101px)"; // debe coincidir con el @media del menú en CSS

  const heroImages = [
    "img/work/imagen11.jpeg",
    "img/work/imagen3.jpeg",
    "img/work/imagen5.jpeg",
    "img/mantenimiento.jpg"
  ];

  initCurtain();
  initHeader();
  initHeroCarousel();
  initCoverageObserver();
  initMobileMenu();
  initScrollProgress();
  initReveal();
  initCounters();

  // --- Telón de bienvenida -------------------------------------------------
  function initCurtain() {
    const curtain = document.getElementById("curtain-overlay");
    if (!curtain) return;

    setTimeout(() => {
      let hidden = false;
      const hide = () => {
        if (hidden) return;
        hidden = true;
        curtain.style.display = "none";
      };

      curtain.classList.add("lift-up");
      // Se oculta al terminar la animación (con respaldo por si no se dispara el evento)
      curtain.addEventListener("transitionend", (e) => {
        if (e.propertyName === "transform") hide();
      });
      setTimeout(hide, CURTAIN_TRANSITION + 100);
    }, CURTAIN_DELAY);
  }

  // --- Header: aparece tras el telón ---------------------------------------
  function initHeader() {
    const header = document.getElementById("header");
    if (!header) return;
    setTimeout(() => header.classList.add("activo"), HEADER_DELAY);
  }

  // --- Carrusel de imágenes del hero ---------------------------------------
  function initHeroCarousel() {
    const hero = document.querySelector(".hero");
    if (!hero || heroImages.length < 2) return;

    heroImages.forEach((src) => { new Image().src = src; }); // precarga

    let index = 0;
    setInterval(() => {
      index = (index + 1) % heroImages.length;
      hero.style.backgroundImage = `url('${heroImages[index]}')`;
    }, HERO_INTERVAL);
  }

  // --- Animación de la sección de cobertura al hacer scroll ----------------
  function initCoverageObserver() {
    const section = document.getElementById("cobertura");
    if (!section || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("active", entry.isIntersecting);
      });
    }, { threshold: 0.3 });

    observer.observe(section);
  }

  // --- Menú hamburguesa ----------------------------------------------------
  function initMobileMenu() {
    const header = document.getElementById("header");
    const button = document.getElementById("menu-toggle");
    if (!header || !button) return;

    const setOpen = (open) => {
      header.classList.toggle("menu-open", open);
      button.setAttribute("aria-expanded", String(open));
      button.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    };

    button.addEventListener("click", () => setOpen(!header.classList.contains("menu-open")));
    header.querySelectorAll(".nav-item a").forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });
    document.addEventListener("click", (e) => { if (!header.contains(e.target)) setOpen(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
    window.matchMedia(DESKTOP_QUERY).addEventListener("change", (e) => { if (e.matches) setOpen(false); });
  }

  // --- Barra de progreso de scroll -----------------------------------------
  function initScrollProgress() {
    const bar = document.getElementById("scroll-progress");
    if (!bar) return;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  // --- Aparición escalonada de elementos al hacer scroll -------------------
  function initReveal() {
    const items = document.querySelectorAll(
      ".about-section h2, .about-section .subtitle, .card, .services-title, .service-item, .stat, .banner-cta, .footer-header, .contact-card"
    );
    if (!("IntersectionObserver" in window)) return;
    const counters = new Map();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.style.transitionDelay = `${(counters.get(el.parentElement) || 0) * 90}ms`;
        counters.set(el.parentElement, (counters.get(el.parentElement) || 0) + 1);
        el.classList.add("in");
        setTimeout(() => { el.style.transitionDelay = ""; }, 1200);
        observer.unobserve(el);
      });
      counters.clear();
    }, { threshold: 0.15 });
    items.forEach((el) => { el.classList.add("reveal"); observer.observe(el); });
  }

  // --- Contadores animados -------------------------------------------------
  function initCounters() {
    const nums = document.querySelectorAll(".stat-num[data-count]");
    if (!nums.length || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const run = (el) => {
      const end = Number(el.dataset.count);
      const start = Number(el.dataset.from || 0);
      const suffix = el.dataset.suffix || "";
      const t0 = performance.now();
      const tick = (now) => {
        const p = Math.min((now - t0) / 1600, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(start + (end - start) * eased) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { run(e.target); observer.unobserve(e.target); } });
    }, { threshold: 0.6 });
    nums.forEach((el) => observer.observe(el));
  }
});