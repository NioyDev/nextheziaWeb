document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pageRoot = document.documentElement;

  if (window.Lenis && !prefersReducedMotion.matches) {
    window.lenis = new Lenis({
      autoRaf: true,
      anchors: false,
      duration: 0.8,
      smoothWheel: true
    });
  }

  window.addEventListener("pagehide", () => {
    window.lenis?.destroy();
  }, { once: true });

  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  const mainContent = document.querySelector("main");
  const footer = document.querySelector("footer");

  if (menuToggle && navLinks) {
    const backdrop = document.createElement("div");
    backdrop.className = "nav-backdrop";
    backdrop.setAttribute("aria-hidden", "true");
    document.body.appendChild(backdrop);
    let menuScrollPosition = 0;

    const closeItem = document.createElement("li");
    closeItem.className = "menu-close-item";
    const closeButton = document.createElement("button");
    closeButton.className = "menu-close";
    closeButton.type = "button";
    closeButton.setAttribute("aria-label", "Cerrar menú");
    closeButton.innerHTML = "<span></span><span></span>";
    closeItem.appendChild(closeButton);
    navLinks.prepend(closeItem);

    const restoreMenuScroll = () => {
      document.body.style.removeProperty("top");
      document.body.style.removeProperty("width");
      navLinks.style.removeProperty("top");
      navLinks.style.removeProperty("bottom");
      backdrop.style.removeProperty("top");
      backdrop.style.removeProperty("bottom");
      backdrop.style.removeProperty("height");
      window.lenis?.start();

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (window.lenis) {
            window.lenis.resize();
            window.lenis.scrollTo(menuScrollPosition, { immediate: true });
          } else {
            window.scrollTo(0, menuScrollPosition);
          }
        });
      });
    };

    const setMenuOpen = (isOpen, restoreFocus = false) => {
      if (isOpen) menuScrollPosition = window.scrollY;

      navLinks.classList.toggle("open", isOpen);
      backdrop.classList.toggle("open", isOpen);
      document.body.classList.toggle("menu-open", isOpen);
      pageRoot.classList.toggle("menu-open", isOpen);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
      [mainContent, footer].forEach((element) => {
        if (!element) return;
        element.inert = isOpen;
        element.setAttribute("aria-hidden", String(isOpen));
      });

      if (isOpen) {
        document.body.style.top = `-${menuScrollPosition}px`;
        document.body.style.width = "100%";
        navLinks.style.top = `${menuScrollPosition}px`;
        navLinks.style.bottom = "auto";
        backdrop.style.top = `${menuScrollPosition}px`;
        backdrop.style.bottom = "auto";
        backdrop.style.height = "100dvh";
        window.lenis?.stop();
        requestAnimationFrame(() => {
          closeButton.focus();
        });
      } else if (restoreFocus) {
        restoreMenuScroll();
        menuToggle.focus();
      } else {
        restoreMenuScroll();
      }
    };

    menuToggle.addEventListener("click", () => {
      setMenuOpen(!navLinks.classList.contains("open"));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    backdrop.addEventListener("click", () => setMenuOpen(false, true));
    closeButton.addEventListener("click", () => setMenuOpen(false, true));

    document.addEventListener("keydown", (event) => {
      const isOpen = navLinks.classList.contains("open");

      if (event.key === "Escape" && isOpen) {
        setMenuOpen(false, true);
      }

      if (event.key === "Tab" && isOpen) {
        const focusable = [
          closeButton,
          ...navLinks.querySelectorAll("a")
        ];
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    window.matchMedia("(max-width: 768px)").addEventListener("change", (event) => {
      if (!event.matches) setMenuOpen(false);
    });
  }

  const faqItems = document.querySelectorAll("#faqList details");
  faqItems.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (item.open) {
        faqItems.forEach((other) => {
          if (other !== item) other.removeAttribute("open");
        });
      }
    });
  });

  const statusIndicator = document.getElementById("statusIndicator");
  if (statusIndicator) {
    const updateStatus = () => {
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/El_Salvador",
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23"
      }).formatToParts(new Date());
      const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
      const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(values.weekday);
      const minutes = Number(values.hour) * 60 + Number(values.minute);
      const isOpen = day >= 1 && day <= 5 && minutes >= 600 && minutes < 990;

      statusIndicator.textContent = isOpen
        ? "● En línea ahora · Sábados y domingos cerrado"
        : "○ Fuera de horario · Lun–Vie 10:00 a. m.–4:30 p. m.";
      statusIndicator.classList.toggle("status-online", isOpen);
      statusIndicator.classList.toggle("status-offline", !isOpen);
    };

    updateStatus();
    window.setInterval(updateStatus, 60 * 1000);
  }

  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  navLinks?.querySelectorAll("a[href]").forEach((link) => {
    if (link.getAttribute("href") === currentPage) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }
  });

  const header = document.querySelector(".header");
  if (header) {
    const syncHeader = () => header.classList.toggle("scrolled", window.scrollY > 8);
    syncHeader();
    window.addEventListener("scroll", syncHeader, { passive: true });
  }

  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  document.querySelectorAll('a[href]').forEach((link) => {
    const href = link.getAttribute("href");
    if (!href || link.target || link.hasAttribute("download")) return;

    let url;
    try {
      url = new URL(href, window.location.href);
    } catch {
      return;
    }

    if (
      url.origin !== window.location.origin ||
      url.pathname === window.location.pathname && url.hash
    ) {
      return;
    }

    link.addEventListener("click", (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      event.preventDefault();
      pageRoot.classList.add("page-leaving");

      const delay = prefersReducedMotion.matches ? 0 : 180;
      window.setTimeout(() => window.location.assign(url.href), delay);
    });
  });
});