/* Zankar Hair Salon — Plain Vanilla JavaScript
   Handles: mobile menu, service category filtering, copy address, gallery lightbox,
   and active section navigation highlighting. */

(function () {
  "use strict";

  /* 1. Mobile navigation drawer */
  const menuToggle = document.getElementById("menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");

  function closeMobileMenu() {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
    mobileMenu.hidden = true;
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", function () {
      const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isExpanded));
      menuToggle.setAttribute(
        "aria-label",
        isExpanded ? "Open navigation menu" : "Close navigation menu"
      );
      mobileMenu.hidden = isExpanded;
    });

    mobileMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMobileMenu);
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 760) {
        closeMobileMenu();
      }
    });
  }

  /* 2. Service category filter */
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const serviceRows = Array.from(document.querySelectorAll("#service-list .service-row"));

  if (filterButtons.length > 0 && serviceRows.length > 0) {
    filterButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        const selected = button.getAttribute("data-filter") || "all";

        filterButtons.forEach(function (btn) {
          const isCurrent = btn === button;
          btn.classList.toggle("is-active", isCurrent);
          btn.setAttribute("aria-pressed", String(isCurrent));
        });

        serviceRows.forEach(function (row) {
          const category = row.getAttribute("data-category");
          row.hidden = selected !== "all" && category !== selected;
        });
      });
    });
  }

  /* 3. Copy address helper */
  const copyAddressBtn = document.getElementById("copy-address-btn");
  const salonAddressEl = document.getElementById("salon-address");
  const copyFeedbackEl = document.getElementById("copy-feedback");

  if (copyAddressBtn && salonAddressEl && copyFeedbackEl) {
    let feedbackTimer = null;

    copyAddressBtn.addEventListener("click", function () {
      const addressText = salonAddressEl.textContent.replace(/\s+/g, " ").trim();

      function showStatus(message) {
        copyFeedbackEl.textContent = message;
        if (feedbackTimer) {
          window.clearTimeout(feedbackTimer);
        }
        feedbackTimer = window.setTimeout(function () {
          copyFeedbackEl.textContent = "";
        }, 3200);
      }

      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard
          .writeText(addressText)
          .then(function () {
            showStatus("Address copied to clipboard.");
          })
          .catch(function () {
            showStatus("Unable to copy automatically. Please select the address above.");
          });
      } else {
        showStatus("Select the address above to copy it.");
      }
    });
  }

  /* 4. Accessible gallery lightbox */
  const galleryTriggers = Array.from(document.querySelectorAll(".gallery-trigger"));
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxCounter = document.getElementById("lightbox-counter");
  const lightboxCloseBtn = document.getElementById("lightbox-close");
  const lightboxPrevBtn = document.getElementById("lightbox-prev");
  const lightboxNextBtn = document.getElementById("lightbox-next");
  const lightboxBackdrop = document.querySelector("[data-lightbox-close]");

  let currentIndex = 0;
  let lastFocusedElement = null;

  function renderLightboxItem(index) {
    if (!galleryTriggers[index] || !lightboxImg || !lightboxCaption || !lightboxCounter) return;
    const trigger = galleryTriggers[index];
    const src = trigger.getAttribute("data-lightbox-src") || "";
    const alt = trigger.getAttribute("data-lightbox-alt") || "";
    const caption = trigger.getAttribute("data-lightbox-caption") || "";

    lightboxImg.src = src;
    lightboxImg.alt = alt;
    lightboxCaption.textContent = caption;
    lightboxCounter.textContent = index + 1 + " / " + galleryTriggers.length;
  }

  function openLightbox(index) {
    if (!lightbox) return;
    currentIndex = index;
    lastFocusedElement = document.activeElement;
    renderLightboxItem(currentIndex);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    if (lightboxCloseBtn) {
      lightboxCloseBtn.focus();
    }
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  function stepLightbox(delta) {
    if (galleryTriggers.length === 0) return;
    currentIndex = (currentIndex + delta + galleryTriggers.length) % galleryTriggers.length;
    renderLightboxItem(currentIndex);
  }

  if (lightbox && galleryTriggers.length > 0) {
    galleryTriggers.forEach(function (trigger, index) {
      trigger.addEventListener("click", function () {
        openLightbox(index);
      });
    });

    if (lightboxCloseBtn) {
      lightboxCloseBtn.addEventListener("click", closeLightbox);
    }
    if (lightboxBackdrop) {
      lightboxBackdrop.addEventListener("click", closeLightbox);
    }
    if (lightboxPrevBtn) {
      lightboxPrevBtn.addEventListener("click", function () {
        stepLightbox(-1);
      });
    }
    if (lightboxNextBtn) {
      lightboxNextBtn.addEventListener("click", function () {
        stepLightbox(1);
      });
    }

    document.addEventListener("keydown", function (event) {
      if (lightbox.hidden) {
        if (event.key === "Escape" && mobileMenu && !mobileMenu.hidden) {
          closeMobileMenu();
          if (menuToggle) menuToggle.focus();
        }
        return;
      }

      if (event.key === "Escape") {
        closeLightbox();
      } else if (event.key === "ArrowLeft") {
        stepLightbox(-1);
      } else if (event.key === "ArrowRight") {
        stepLightbox(1);
      }
    });
  }

  /* 5. Active section highlight in desktop nav */
  const navLinks = Array.from(document.querySelectorAll(".primary-nav .nav-link"));
  const sections = navLinks
    .map(function (link) {
      const id = link.getAttribute("href");
      return id && id.startsWith("#") ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const activeId = "#" + entry.target.id;
          navLinks.forEach(function (link) {
            link.classList.toggle("is-current", link.getAttribute("href") === activeId);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }
})();