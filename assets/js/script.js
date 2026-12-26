document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pageRoot = document.documentElement;
  const socialIconNames = new Map([
    ["youtube.com", "youtube"],
    ["instagram.com", "instagram"],
    ["tiktok.com", "tiktok"],
    ["x.com", "x"],
    ["github.com", "github"]
  ]);
  const svgNamespace = "http://www.w3.org/2000/svg";

  document.querySelectorAll(".footer-links a, .social-grid a").forEach((link) => {
    const hostname = new URL(link.href).hostname.replace(/^www\./, "");
    const iconName = socialIconNames.get(hostname);
    if (!iconName || link.querySelector(".social-icon")) return;

    const icon = document.createElementNS(svgNamespace, "svg");
    const use = document.createElementNS(svgNamespace, "use");
    icon.classList.add("social-icon");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("aria-hidden", "true");
    icon.setAttribute("focusable", "false");
    use.setAttribute("href", `assets/images/social-icons.svg#${iconName}`);
    icon.append(use);
    link.prepend(icon);
  });

  const pageTransitionStorageKey = "nexthezia-page-transition-to";
  const anime = window.anime;
  const canAnimateMotion = () => !prefersReducedMotion.matches && typeof anime?.animate === "function";
  const clearPageTransitionStyles = () => {
    document.body.style.removeProperty("opacity");
    document.body.style.removeProperty("transform");
    document.body.style.removeProperty("translate");
  };
  const animatePageEntry = () => {
    if (!canAnimateMotion() || !document.body) return;

    document.body.style.opacity = "0";
    document.body.style.transform = "translateY(8px)";
    anime.animate(document.body, {
      opacity: 1,
      translateY: 0,
      duration: 220,
      ease: "out(3)",
      onComplete: clearPageTransitionStyles
    });
  };

  let transitionDestination;
  try {
    transitionDestination = sessionStorage.getItem(pageTransitionStorageKey);
    sessionStorage.removeItem(pageTransitionStorageKey);
  } catch (error) {
    console.error("Page transition state could not be read.", error);
  }

  if (transitionDestination === window.location.href) animatePageEntry();

  window.addEventListener("pageshow", (event) => {
    if (event.persisted) animatePageEntry();
  });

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
    clearPageTransitionStyles();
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
  const faqControls = new Map();

  if (faqItems.length && !prefersReducedMotion.matches && typeof anime?.animate !== "function") {
    console.error("Anime.js did not load; FAQ answers will open and close without animation.");
  }

  faqItems.forEach((item) => {
    const summary = item.querySelector("summary");
    const answer = item.querySelector("p");

    if (!summary || !answer) {
      throw new Error("An FAQ item is missing its question or answer.");
    }

    let targetOpen = item.open;
    let answerAnimation;

    const clearAnswerAnimation = () => {
      answer.style.removeProperty("height");
      answer.style.removeProperty("opacity");
      answer.style.removeProperty("overflow");
    };

    const setOpen = (shouldOpen) => {
      if (targetOpen === shouldOpen) return;

      targetOpen = shouldOpen;
      answerAnimation?.cancel();

      if (!canAnimateMotion()) {
        item.open = shouldOpen;
        clearAnswerAnimation();
        return;
      }

      if (shouldOpen) {
        const wasOpen = item.open;
        item.open = true;
        if (!wasOpen) {
          answer.style.height = "0px";
          answer.style.opacity = "0";
        }
        answer.style.overflow = "hidden";

        answerAnimation = anime.animate(answer, {
          height: answer.scrollHeight,
          opacity: 1,
          duration: 220,
          ease: "out(3)",
          onComplete: () => {
            if (targetOpen) clearAnswerAnimation();
          }
        });
        return;
      }

      if (!item.open) return;

      answer.style.height = `${answer.getBoundingClientRect().height}px`;
      answer.style.overflow = "hidden";
      answerAnimation = anime.animate(answer, {
        height: 0,
        opacity: 0,
        duration: 140,
        ease: "in(2)",
        onComplete: () => {
          if (targetOpen) return;
          item.open = false;
          clearAnswerAnimation();
        }
      });
    };

    faqControls.set(item, setOpen);
    summary.addEventListener("click", (event) => {
      event.preventDefault();
      const shouldOpen = !targetOpen;
      if (shouldOpen) {
        faqItems.forEach((other) => {
          if (other !== item) faqControls.get(other)?.(false);
        });
      }
      setOpen(shouldOpen);
    });
  });

  const usdFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2
  });
  const usdWholeFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  });
  const hasPricingPlans = document.querySelector("[data-pricing-plan]");
  const canAnimatePrices = canAnimateMotion();

  if (hasPricingPlans && !prefersReducedMotion.matches && !canAnimatePrices) {
    console.error("Anime.js did not load; plan prices will update without animation.");
  }

  const formatUsd = (amount) => {
    const roundedAmount = Math.round(amount * 100) / 100;
    return Number.isInteger(roundedAmount)
      ? usdWholeFormatter.format(roundedAmount)
      : usdFormatter.format(roundedAmount);
  };

  document.querySelectorAll("[data-pricing-plan]").forEach((plan) => {
    const slider = plan.querySelector("[data-pages-slider]");
    const pageOutput = plan.querySelector("[data-pages-output]");
    const priceOutput = plan.querySelector("[data-current-price]");
    const whatsappLink = plan.querySelector("[data-whatsapp-cta]");

    if (!slider || !pageOutput || !priceOutput || !whatsappLink) {
      throw new Error("A pricing plan is missing its page selector or price output.");
    }

    const basePrice = Number(plan.dataset.basePrice);
    const percentPerBlock = Number(plan.dataset.percentPerBlock);
    const pagesPerBlock = Number(plan.dataset.pagesPerBlock);
    const includedPages = Number(plan.dataset.includedPages);
    const minimumAdditionalPages = Number(slider.min);
    const maximumAdditionalPages = Number(slider.max);
    const planName = plan.dataset.planName;

    if (
      !Number.isFinite(basePrice) ||
      !Number.isFinite(percentPerBlock) ||
      !Number.isFinite(pagesPerBlock) ||
      !Number.isFinite(includedPages) ||
      includedPages < 1 ||
      pagesPerBlock <= 0 ||
      !Number.isFinite(minimumAdditionalPages) ||
      !Number.isFinite(maximumAdditionalPages) ||
      minimumAdditionalPages !== 0 ||
      maximumAdditionalPages < minimumAdditionalPages ||
      !planName
    ) {
      throw new Error("A pricing plan has invalid price, page range, or name data.");
    }

    let displayedPrice = basePrice;
    let priceAnimation;
    let pageOutputAnimation;
    let pageChangeSequence = 0;

    const animatePageOutput = (label) => {
      pageOutputAnimation?.cancel();
      const currentSequence = ++pageChangeSequence;

      if (!canAnimatePrices || prefersReducedMotion.matches) {
        pageOutput.textContent = label;
        return;
      }

      pageOutputAnimation = anime.animate(pageOutput, {
        opacity: 0,
        translateY: -4,
        duration: 80,
        ease: "in(2)",
        onComplete: () => {
          if (currentSequence !== pageChangeSequence) return;
          pageOutput.textContent = label;
          pageOutputAnimation = anime.animate(pageOutput, {
            opacity: 1,
            translateY: 0,
            duration: 110,
            ease: "out(3)"
          });
        }
      });
    };

    const updatePlanPrice = (animateChange = false) => {
      const additionalPages = Number(slider.value);
      const totalPages = includedPages + additionalPages;
      const multiplier = 1 + (percentPerBlock / 100) * (additionalPages / pagesPerBlock);
      const totalPrice = Math.round(basePrice * multiplier * 100) / 100;
      const formattedPrice = formatUsd(totalPrice);
      const pageLabel = totalPages === 1 ? "página" : "páginas";
      const additionalPageLabel = additionalPages === 1 ? "página adicional" : "páginas adicionales";
      const whatsappMessage = `Hola Nexthezia Studios, quiero el ${planName} con ${totalPages} ${pageLabel} en total (${additionalPages} ${additionalPageLabel}). Precio estimado en la web: ${formattedPrice}.`;
      const whatsappUrl = new URL(whatsappLink.href);

      pageOutput.setAttribute("aria-label", `${additionalPages} ${additionalPageLabel}`);
      if (animateChange) {
        animatePageOutput(String(additionalPages));
      } else {
        pageOutput.textContent = String(additionalPages);
      }
      slider.setAttribute("aria-valuetext", `${additionalPages} ${additionalPageLabel}; ${totalPages} ${pageLabel} en total; ${formattedPrice} pago único`);
      whatsappLink.setAttribute("aria-label", `Elegir ${planName}, ${totalPages} ${pageLabel} en total, ${additionalPages} ${additionalPageLabel}, ${formattedPrice} por WhatsApp`);
      whatsappUrl.searchParams.set("text", whatsappMessage);
      whatsappLink.href = whatsappUrl.toString();

      if (!animateChange || !canAnimatePrices || prefersReducedMotion.matches) {
        priceAnimation?.cancel();
        displayedPrice = totalPrice;
        priceOutput.textContent = formattedPrice;
        return;
      }

      priceAnimation?.cancel();
      const priceTween = { value: displayedPrice };
      priceAnimation = anime.animate(priceTween, {
        value: totalPrice,
        duration: 220,
        ease: "out(3)",
        onUpdate: () => {
          displayedPrice = priceTween.value;
          priceOutput.textContent = formatUsd(displayedPrice);
        },
        onComplete: () => {
          displayedPrice = totalPrice;
          priceOutput.textContent = formattedPrice;
        }
      });
    };

    slider.addEventListener("input", () => updatePlanPrice(true));
    updatePlanPrice();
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

  let pageNavigationStarted = false;
  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;

    const link = event.target.closest("a[href]");
    if (
      !link ||
      link.target ||
      link.hasAttribute("download") ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      pageNavigationStarted ||
      !canAnimateMotion()
    ) {
      return;
    }

    const url = new URL(link.href);
    if (
      url.origin !== window.location.origin ||
      !/\.html?$/i.test(url.pathname) ||
      url.pathname === window.location.pathname
    ) {
      return;
    }

    try {
      sessionStorage.setItem(pageTransitionStorageKey, url.href);
    } catch (error) {
      console.error("Page transition state could not be saved; native navigation will continue.", error);
      return;
    }

    try {
      anime.animate(document.body, {
        opacity: 0,
        translateY: -8,
        duration: 160,
        ease: "in(2)",
        onComplete: () => window.location.assign(url.href)
      });
    } catch (error) {
      sessionStorage.removeItem(pageTransitionStorageKey);
      console.error("Page exit animation failed; native navigation will continue.", error);
      return;
    }

    event.preventDefault();
    pageNavigationStarted = true;
  });
});