document.addEventListener("DOMContentLoaded", () => {
  // 1. Menú móvil desplegable
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 2. Acordeón limpio en FAQ (cierra las demás preguntas al abrir una)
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

  // 3. Indicador de estado en vivo según horario de El Salvador (Lun-Vie 10:00 - 16:30)
  const statusIndicator = document.getElementById("statusIndicator");
  if (statusIndicator) {
    try {
      const nowSV = new Date(
        new Date().toLocaleString("en-US", { timeZone: "America/El_Salvador" })
      );
      const day = nowSV.getDay(); // 0 = Dom, 1 = Lun ... 6 = Sáb
      const minutes = nowSV.getHours() * 60 + nowSV.getMinutes();

      const isWeekday = day >= 1 && day <= 5;
      const isOpenHours = minutes >= 10 * 60 && minutes < 16 * 60 + 30;

      if (isWeekday && isOpenHours) {
        statusIndicator.textContent = "● En línea ahora · Sáb y Dom cerrado";
        statusIndicator.classList.add("status-online");
      } else {
        statusIndicator.textContent = "○ Fuera de horario · Sáb y Dom cerrado";
        statusIndicator.classList.add("status-offline");
      }
    } catch {
      statusIndicator.textContent = "Sábado y domingo: Cerrado";
    }
  }

  // 4. Resaltado de enlace activo en la navegación al hacer scroll
  const sections = document.querySelectorAll("main section[id]");
  const navAnchors = document.querySelectorAll(".nav-links a");

  const updateActiveNav = () => {
    const scrollPos = window.scrollY + 120;
    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute("id");

      if (scrollPos >= top && scrollPos < top + height) {
        navAnchors.forEach((a) => {
          a.classList.toggle("active", a.getAttribute("href") === `#${id}`);
        });
      }
    });
  };

  window.addEventListener("scroll", updateActiveNav, { passive: true });
  updateActiveNav();

  // 5. Año dinámico en el footer
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
});