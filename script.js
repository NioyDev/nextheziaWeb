document.addEventListener("DOMContentLoaded", () => {
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  if (menuToggle && navLinks) {
    const closeMenu = (restoreFocus = false) => {
      navLinks.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      if (restoreFocus) menuToggle.focus();
    };

    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => closeMenu(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navLinks.classList.contains("open")) {
        closeMenu(true);
      }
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
});