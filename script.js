/* ==========================================================================
   GORDON LOGISTICS – INTERAKTYVUS VEIKIMAS (script.js)
   Visi svetainės tekstai ir struktūra yra faile index.html.
   Šis failas atsakingas tik už mygtukų, meniu, formos ir animacijų veikimą.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  /* ------------------------------------------------------------------------
     1. Viršutinės juostos šešėlis slenkant puslapį
     ------------------------------------------------------------------------ */
  const headerBar = document.getElementById("header-bar");
  const updateHeaderShadow = () => {
    if (!headerBar) return;
    headerBar.classList.toggle("header-bar-scrolled", window.scrollY > 8);
  };
  updateHeaderShadow();
  window.addEventListener("scroll", updateHeaderShadow, { passive: true });

  /* ------------------------------------------------------------------------
     2. Mobiliojo meniu atidarymas / uždarymas
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById("mobile-menu-toggle");
  const menuOverlay = document.getElementById("mobile-menu-overlay");
  const menuBackdrop = document.getElementById("mobile-menu-backdrop");
  const iconOpen = menuToggle?.querySelector('[data-menu-icon="open"]');
  const iconClose = menuToggle?.querySelector('[data-menu-icon="close"]');

  const setMenuOpen = (isOpen) => {
    if (!menuOverlay || !menuToggle) return;
    menuOverlay.hidden = !isOpen;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Uždaryti meniu" : "Atidaryti meniu");
    if (iconOpen) iconOpen.hidden = isOpen;
    if (iconClose) iconClose.hidden = !isOpen;
    document.body.style.overflow = isOpen ? "hidden" : "";
  };

  menuToggle?.addEventListener("click", () => {
    const currentlyOpen = menuToggle.getAttribute("aria-expanded") === "true";
    setMenuOpen(!currentlyOpen);
  });
  menuBackdrop?.addEventListener("click", () => setMenuOpen(false));
  document.querySelectorAll(".mobile-nav-link").forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  /* ------------------------------------------------------------------------
     3. Mobiliųjų paslaugų skirtukų perjungimas (Krovinių gabenimas / Sandėliavimas)
     ------------------------------------------------------------------------ */
  const serviceTabs = document.querySelectorAll("[data-service-tab]");
  const servicePanels = document.querySelectorAll("[data-service-panel]");

  serviceTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.getAttribute("data-service-tab");
      serviceTabs.forEach((btn) => {
        btn.setAttribute("aria-selected", String(btn === tab));
      });
      servicePanels.forEach((panel) => {
        const isMatch = panel.getAttribute("data-service-panel") === target;
        panel.classList.toggle("block", isMatch);
        panel.classList.toggle("hidden", !isMatch);
      });
    });
  });

  /* ------------------------------------------------------------------------
     4. Rekvizitų kopijavimo mygtukai
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy") || "";
      const label = btn.getAttribute("data-copy-label") || "";
      const copyIcon = btn.querySelector('[data-icon="copy"]');
      const checkIcon = btn.querySelector('[data-icon="check"]');

      try {
        await navigator.clipboard.writeText(value);
        if (copyIcon) copyIcon.hidden = true;
        if (checkIcon) checkIcon.hidden = false;
        btn.setAttribute("aria-label", label + " nukopijuota");

        window.setTimeout(() => {
          if (copyIcon) copyIcon.hidden = false;
          if (checkIcon) checkIcon.hidden = true;
          btn.setAttribute("aria-label", "Kopijuoti: " + label);
        }, 1600);
      } catch {
        // Naršyklė neleido pasiekti iškarpinės
      }
    });
  });

  /* ------------------------------------------------------------------------
     5. Užklausos forma: pasirinkimų būsenos, patikra ir el. laiško paruošimas
     ------------------------------------------------------------------------ */
  const quoteForm = document.getElementById("quote-form");
  const quoteSuccess = document.getElementById("quote-success");
  const quoteMailtoLink = document.getElementById("quote-mailto-link");
  const quoteResetBtn = document.getElementById("quote-reset-btn");

  const syncChoiceStyles = () => {
    if (!quoteForm) return;
    quoteForm.querySelectorAll(".service-option").forEach((label) => {
      const input = label.querySelector('input[type="radio"]');
      label.setAttribute("data-selected", String(Boolean(input?.checked)));
    });
    quoteForm.querySelectorAll(".region-option").forEach((label) => {
      const input = label.querySelector('input[type="checkbox"]');
      label.setAttribute("data-selected", String(Boolean(input?.checked)));
    });
  };

  quoteForm?.addEventListener("change", syncChoiceStyles);
  syncChoiceStyles();

  const setFieldError = (fieldName, hasError) => {
    const el = quoteForm?.querySelector(`[data-error="${fieldName}"]`);
    if (el) el.hidden = !hasError;
  };

  quoteForm?.addEventListener("submit", (event) => {
    event.preventDefault();

    const data = new FormData(quoteForm);
    const service = String(data.get("service") || "").trim();
    const regions = data.getAll("regions").map((v) => String(v));
    const weight = String(data.get("weight") || "").trim();
    const pallets = String(data.get("pallets") || "").trim();
    const comment = String(data.get("comment") || "").trim();
    const company = String(data.get("company") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const email = String(data.get("email") || "").trim();

    const errors = {
      service: !service,
      regions: regions.length === 0,
      company: !company,
      phone: !phone,
      email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
    };

    Object.entries(errors).forEach(([key, hasError]) => setFieldError(key, hasError));
    if (Object.values(errors).some(Boolean)) return;

    // Užpildome santrauką patvirtinimo lange
    const summaryMap = {
      service,
      regions: regions.join(", "),
      company,
      phone,
      email,
    };
    Object.entries(summaryMap).forEach(([key, val]) => {
      const dd = quoteSuccess?.querySelector(`[data-summary="${key}"]`);
      if (dd) dd.textContent = val;
    });

    // Paruošiame mailto nuorodą pardavimų skyriui
    const subject = `Užklausa: ${service || "paslauga"} – ${company || "įmonė"}`;
    const body = [
      `Paslaugos tipas: ${service}`,
      `Regionas: ${regions.join(", ")}`,
      `Svoris, kg: ${weight || "nenurodyta"}`,
      `Palečių skaičius: ${pallets || "nenurodyta"}`,
      `Komentaras: ${comment || "nenurodyta"}`,
      `Įmonė: ${company}`,
      `Telefonas: ${phone}`,
      `El. paštas: ${email}`,
    ].join("\n");

    if (quoteMailtoLink) {
      quoteMailtoLink.href = `mailto:sales@gordon.lt?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }

    quoteForm.hidden = true;
    if (quoteSuccess) quoteSuccess.hidden = false;
  });

  quoteResetBtn?.addEventListener("click", () => {
    quoteForm?.reset();
    syncChoiceStyles();
    ["service", "regions", "company", "phone", "email"].forEach((k) => setFieldError(k, false));
    if (quoteSuccess) quoteSuccess.hidden = true;
    if (quoteForm) quoteForm.hidden = false;
  });

  /* ------------------------------------------------------------------------
     6. Slapukų juosta ir politikos langas (modalas)
     ------------------------------------------------------------------------ */
  const COOKIE_KEY = "gordon-cookie-consent";
  const cookieBanner = document.getElementById("cookie-banner");
  const cookieAcceptBtn = document.getElementById("cookie-accept-btn");
  const cookieModal = document.getElementById("cookie-modal");
  const cookieModalBackdrop = document.getElementById("cookie-modal-backdrop");
  const cookieModalClose = document.getElementById("cookie-modal-close");

  let isAccepted = false;
  try {
    isAccepted = window.localStorage.getItem(COOKIE_KEY) === "accepted";
  } catch {
    isAccepted = false;
  }

  const updateCookieBanner = () => {
    if (!cookieBanner) return;
    cookieBanner.hidden = isAccepted;
    document.body.style.paddingBottom = isAccepted ? "" : "4.25rem";
  };
  updateCookieBanner();

  cookieAcceptBtn?.addEventListener("click", () => {
    try {
      window.localStorage.setItem(COOKIE_KEY, "accepted");
    } catch {
      // localStorage gali būti išjungtas kai kuriose naršyklėse
    }
    isAccepted = true;
    updateCookieBanner();
  });

  const setCookieModalOpen = (isOpen) => {
    if (!cookieModal) return;
    cookieModal.hidden = !isOpen;
  };

  document.querySelectorAll("[data-open-cookie-policy]").forEach((btn) => {
    btn.addEventListener("click", () => setCookieModalOpen(true));
  });
  cookieModalBackdrop?.addEventListener("click", () => setCookieModalOpen(false));
  cookieModalClose?.addEventListener("click", () => setCookieModalOpen(false));

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setMenuOpen(false);
      setCookieModalOpen(false);
    }
  });

  /* ------------------------------------------------------------------------
     7. Švelnus sekcijų atsiradimas slenkant (scroll reveal)
     ------------------------------------------------------------------------ */
  const reveals = Array.from(document.querySelectorAll(".reveal"));

  const showAllReveals = () => {
    reveals.forEach((el) => el.classList.add("is-visible"));
  };

  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -24px 0px" }
    );

    reveals.forEach((el) => observer.observe(el));

    // Atsarginis patikrinimas, kad greitai slenkant ar spausdinant niekas neliktų nematoma
    window.addEventListener("beforeprint", showAllReveals);
    window.setTimeout(() => {
      reveals.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight + 60) {
          el.classList.add("is-visible");
        }
      });
    }, 350);
  } else {
    showAllReveals();
  }
});
