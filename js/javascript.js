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

  // Posición de cada estado sobre img/map.png, en % del ancho y alto de la imagen.
  // El nombre debe coincidir con el texto de su .state-item en index.html.
  const mapPins = {
    "Baja California":     [1.3, 1.3],
    "Baja California Sur": [21.4, 53.0],
    "Chihuahua":           [32.8, 9.2],
    "Coahuila":            [50.1, 44.6],
    "Zacatecas":           [43.5, 54.2],
    "San Luis Potosí":     [54.0, 61.0],
    "Jalisco":             [36.6, 67.9],
    "Quintana Roo":        [95.2, 70.9],
    "Guanajuato":          [49.6, 67.4],
    "Ciudad de México":    [57.2, 76.0],
    "Estado de México":    [55.6, 75.4],
    "Guerrero":            [55.6, 88.4],
    "Veracruz":            [61.3, 60.4],
    "Puebla":              [60.8, 77.0],
    "Campeche":            [88.2, 75.4],
    "Yucatán":             [89.4, 63.9]
  };

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  initCurtain();
  initHeader();
  initHeroCarousel();
  initCoverageObserver();
  initMobileMenu();
  initScrollProgress();
  initReveal();
  initCounters();
  initGenerator();
  initMissionTabs();
  initProjects();
  initCoverageMap();
  initScrollSpy();
  initBackToTop();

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

  // --- Carrusel de imágenes del hero, con indicadores ----------------------
  function initHeroCarousel() {
    const hero = document.querySelector(".hero");
    if (!hero || heroImages.length < 2) return;

    heroImages.forEach((src) => { new Image().src = src; }); // precarga

    const dots = document.createElement("div");
    dots.className = "hero-dots";
    const buttons = heroImages.map((_, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "hero-dot";
      b.setAttribute("aria-label", `Ver imagen ${i + 1} de ${heroImages.length}`);
      b.addEventListener("click", () => { show(i); restart(); });
      dots.appendChild(b);
      return b;
    });
    hero.appendChild(dots);

    let index = 0;
    let timer;
    function show(i) {
      index = i;
      hero.style.backgroundImage = `url('${heroImages[i]}')`;
      buttons.forEach((b, j) => b.setAttribute("aria-current", String(j === i)));
    }
    function restart() {
      clearInterval(timer);
      timer = setInterval(() => show((index + 1) % heroImages.length), HERO_INTERVAL);
    }
    show(0);
    restart();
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
  // Se repite cada vez que el elemento vuelve a la pantalla: se oculta cuando
  // sale por completo y se anima de nuevo al regresar.
  function initReveal() {
    const items = document.querySelectorAll(
      ".about-section h2, .about-section .subtitle, .card, .services-title, .service-item, .stat, .banner-cta, .footer-header, .contact-card, .mvo-section h2, .mvo, .projects-section h2, .projects-subtitle, .project-card"
    );
    if (!("IntersectionObserver" in window)) return;
    const SHOW_AT = 0.15; // fracción visible para que aparezca
    const counters = new Map();
    const timers = new WeakMap();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const el = entry.target;
        if (entry.intersectionRatio >= SHOW_AT && !el.classList.contains("in")) {
          el.style.transitionDelay = `${(counters.get(el.parentElement) || 0) * 90}ms`;
          counters.set(el.parentElement, (counters.get(el.parentElement) || 0) + 1);
          el.classList.add("in");
          clearTimeout(timers.get(el));
          timers.set(el, setTimeout(() => { el.style.transitionDelay = ""; }, 1200));
        } else if (!entry.isIntersecting && el.classList.contains("in")) {
          // ya no se ve: se prepara para animarse otra vez
          clearTimeout(timers.get(el));
          el.style.transitionDelay = "";
          el.classList.remove("in");
        }
      });
      counters.clear();
    }, { threshold: [0, SHOW_AT] });
    items.forEach((el) => { el.classList.add("reveal"); observer.observe(el); });
  }

  // --- Contadores animados -------------------------------------------------
  function initCounters() {
    const nums = document.querySelectorAll(".stat-num[data-count]");
    if (!nums.length || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const runs = new WeakMap(); // identifica la cuenta vigente de cada cifra
    const run = (el) => {
      const end = Number(el.dataset.count);
      const start = Number(el.dataset.from || 0);
      const suffix = el.dataset.suffix || "";
      const t0 = performance.now();
      const id = {};
      runs.set(el, id);
      const tick = (now) => {
        if (runs.get(el) !== id) return; // empezó otra cuenta: esta se detiene
        const p = Math.min((now - t0) / 1600, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(start + (end - start) * eased) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    // Cuenta de nuevo cada vez que la cifra vuelve a la pantalla
    const done = new WeakSet();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.intersectionRatio >= 0.6 && !done.has(e.target)) {
          done.add(e.target);
          run(e.target);
        } else if (!e.isIntersecting && done.has(e.target)) {
          done.delete(e.target);
          runs.delete(e.target);
          e.target.textContent = (e.target.dataset.from || 0) + (e.target.dataset.suffix || "");
        }
      });
    }, { threshold: [0, 0.6] });
    nums.forEach((el) => observer.observe(el));
  }

  // --- Planta interactiva: números que funcionan con clic y al tocar -------
  function initGenerator() {
    const container = document.querySelector(".generator-container");
    const info = document.getElementById("generator-info");
    if (!container) return;
    const parts = [...container.querySelectorAll(".part-wrapper")];

    // En celular los objetivos se muestran en un panel debajo de la planta
    const render = (part) => {
      if (!info) return;
      info.innerHTML = "";
      info.classList.toggle("has-content", !!part);
      if (!part) return;
      const title = document.createElement("h3");
      title.className = "generator-info-title";
      title.textContent = part.querySelector(".crop-part").alt;
      info.appendChild(title);
      part.querySelectorAll(".tooltip").forEach((tip) => {
        const item = document.createElement("div");
        item.className = "generator-info-item";
        item.innerHTML = tip.innerHTML;
        info.appendChild(item);
      });
    };

    const select = (part) => {
      const open = !!part && !part.classList.contains("is-open");
      parts.forEach((p) => {
        const on = open && p === part;
        p.classList.toggle("is-open", on);
        const hs = p.querySelector(".part-hotspot");
        if (hs) hs.setAttribute("aria-expanded", String(on));
      });
      container.classList.toggle("has-open", open);
      render(open ? part : null);
    };

    parts.forEach((part, i) => {
      const img = part.querySelector(".crop-part");
      const hotspot = document.createElement("button");
      hotspot.type = "button";
      hotspot.className = "part-hotspot";
      hotspot.textContent = String(i + 1);
      hotspot.setAttribute("aria-label", `Ver objetivos: ${img.alt}`);
      hotspot.setAttribute("aria-expanded", "false");
      hotspot.addEventListener("click", () => select(part));
      part.appendChild(hotspot);
      img.addEventListener("click", () => select(part));
    });

    document.addEventListener("click", (e) => {
      if (!container.contains(e.target) && !(info && info.contains(e.target))) select(null);
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") select(null); });
  }

  // --- Proyectos: filtro por sector ----------------------------------------
  function initProjects() {
    const filters = document.querySelector(".projects-filters");
    const cards = [...document.querySelectorAll(".project-card")];
    if (!filters || !cards.length) return;
    const buttons = [...filters.querySelectorAll(".projects-filter")];

    // agrega a cada botón el número de proyectos de su sector
    buttons.forEach((btn) => {
      const key = btn.dataset.filter;
      const n = key === "todos" ? cards.length : cards.filter((c) => c.dataset.sector === key).length;
      const count = document.createElement("span");
      count.className = "projects-count";
      count.textContent = String(n);
      btn.appendChild(count);
    });

    const apply = (key) => {
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === key)));
      let i = 0;
      cards.forEach((card) => {
        const show = key === "todos" || card.dataset.sector === key;
        card.hidden = !show;
        card.classList.remove("is-entering");
        if (show && !reduceMotion) {
          void card.offsetWidth; // reinicia la animación
          card.style.animationDelay = `${i++ * 70}ms`;
          card.classList.add("is-entering");
        }
      });
    };

    buttons.forEach((btn) => btn.addEventListener("click", () => apply(btn.dataset.filter)));
    filters.classList.add("is-ready");
  }

  // --- Misión, Visión y Objetivo: pestañas ----------------------------------
  function initMissionTabs() {
    const root = document.getElementById("mvo");
    if (!root) return;
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const panels = tabs.map((t) => document.getElementById(t.getAttribute("aria-controls")));
    if (!tabs.length || panels.some((p) => !p)) return;

    // numera las etiquetas para que aparezcan una tras otra
    panels.forEach((p) => p.querySelectorAll(".mvo-points li").forEach((li, i) => li.style.setProperty("--i", i)));

    const select = (index, focus) => {
      tabs.forEach((t, i) => {
        const on = i === index;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        panels[i].hidden = !on;
      });
      if (focus) tabs[index].focus();
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => select(i, false));
      tab.addEventListener("keydown", (e) => {
        const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
        if (e.key in keys) {
          e.preventDefault();
          select((i + keys[e.key] + tabs.length) % tabs.length, true);
        } else if (e.key === "Home") {
          e.preventDefault(); select(0, true);
        } else if (e.key === "End") {
          e.preventDefault(); select(tabs.length - 1, true);
        }
      });
    });

    root.classList.add("is-ready");
    select(0, false);
  }

  // --- Mapa de cobertura: marcadores enlazados con la lista de estados -----
  function initCoverageMap() {
    const map = document.querySelector(".map-container");
    const items = [...document.querySelectorAll(".coverage-section .state-item")];
    if (!map || !items.length) return;

    const pairs = [];
    items.forEach((item, i) => {
      const name = item.textContent.trim();
      const pos = mapPins[name];
      if (!pos) return;
      const pin = document.createElement("button");
      pin.type = "button";
      pin.className = "map-pin";
      pin.style.left = `${pos[0]}%`;
      pin.style.top = `${pos[1]}%`;
      pin.style.setProperty("--d", `${300 + i * 70}ms`);
      pin.setAttribute("aria-label", name);
      const label = document.createElement("span");
      label.className = "map-pin-label";
      label.textContent = name;
      pin.appendChild(label);
      map.appendChild(pin);

      item.tabIndex = 0;
      item.setAttribute("role", "button");
      pairs.push({ item, pin });
    });

    let locked = null; // estado elegido con clic o toque
    const highlight = (pair) => {
      pairs.forEach((p) => {
        p.item.classList.toggle("is-active", p === pair);
        p.pin.classList.toggle("is-active", p === pair);
      });
      map.classList.toggle("has-active", !!pair);
    };

    pairs.forEach((pair) => {
      [pair.item, pair.pin].forEach((el) => {
        el.addEventListener("mouseenter", () => highlight(pair));
        el.addEventListener("mouseleave", () => highlight(locked));
        el.addEventListener("focus", () => highlight(pair));
        el.addEventListener("blur", () => highlight(locked));
        el.addEventListener("click", () => {
          locked = locked === pair ? null : pair;
          highlight(locked);
        });
      });
      pair.item.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pair.item.click(); }
      });
    });

    document.addEventListener("click", (e) => {
      if (locked && !pairs.some((p) => p.item.contains(e.target) || p.pin.contains(e.target))) {
        locked = null;
        highlight(null);
      }
    });
  }

  // --- Menú: marca la sección que se está viendo ---------------------------
  function initScrollSpy() {
    const pairs = [...document.querySelectorAll('.nav-item a[href^="#"]')]
      .map((a) => ({ li: a.parentElement, el: document.querySelector(a.getAttribute("href")) }))
      .filter((p) => p.el);
    if (!pairs.length) return;

    // Secciones sin enlace propio que marcan otro (data-nav="nosotros" → NOSOTROS)
    document.querySelectorAll("[data-nav]").forEach((el) => {
      const link = document.querySelector(`.nav-item a[href="#${el.dataset.nav}"]`);
      if (link) pairs.push({ li: link.parentElement, el });
    });

    let ticking = false;
    const update = () => {
      ticking = false;
      const line = window.innerHeight * 0.35;
      let current = pairs[0];
      let best = -Infinity;
      pairs.forEach((p) => {
        const top = p.el.getBoundingClientRect().top;
        if (top <= line && top > best) { best = top; current = p; }
      });
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) current = pairs.find((p) => p.el.id === "contacto") || current;
      pairs.forEach((p) => p.li.classList.toggle("active", p.li === current.li));
    };
    window.addEventListener("scroll", () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  // --- Botón para volver arriba --------------------------------------------
  function initBackToTop() {
    const btn = document.getElementById("back-to-top");
    if (!btn) return;
    const update = () => btn.classList.toggle("visible", window.scrollY > 600);
    window.addEventListener("scroll", update, { passive: true });
    btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));
    update();
  }
});