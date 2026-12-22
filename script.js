document.addEventListener("DOMContentLoaded", () => {
  // Copyright year
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Header scroll state
  const header = document.querySelector(".site-header");
  const syncHeaderScroll = () => {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 12);
  };
  syncHeaderScroll();
  window.addEventListener("scroll", syncHeaderScroll, { passive: true });

  // Mobile menu toggle
  const menuToggle = document.querySelector(".menu-toggle");
  const navLinks = document.getElementById("primary-nav");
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

  // Global drag state to prevent opening modal while sliding
  let isSliderDragging = false;
  let hasSliderDragged = false;

  // True Slide Engine (Slide Not Scroll)
  let currentSlide = 0;
  const track = document.getElementById("products-track");
  const prevBtn = document.getElementById("slider-prev");
  const nextBtn = document.getElementById("slider-next");
  const pagination = document.getElementById("slider-pagination");
  const filterButtons = document.querySelectorAll(".filter-pill");
  const productCards = document.querySelectorAll(".product-card[data-category]");

  const getVisibleCards = () => (track ? Array.from(track.querySelectorAll(".product-card:not(.is-hidden)")) : []);

  const updateSlidePosition = () => {
    if (!track) return;
    const visible = getVisibleCards();
    const count = visible.length;
    if (!count) {
      if (prevBtn) prevBtn.disabled = true;
      if (nextBtn) nextBtn.disabled = true;
      if (pagination) pagination.innerHTML = "";
      return;
    }

    const viewportWidth = track.parentElement ? track.parentElement.offsetWidth : window.innerWidth;
    let cardsPerView = 3;
    if (viewportWidth < 680) cardsPerView = 1;
    else if (viewportWidth < 1024) cardsPerView = 2;

    const maxSlide = Math.max(0, count - cardsPerView);
    if (currentSlide > maxSlide) currentSlide = maxSlide;
    if (currentSlide < 0) currentSlide = 0;

    const firstCard = visible[0];
    const cardWidth = firstCard ? firstCard.offsetWidth : 360;
    const gap = 22;
    const offset = currentSlide * (cardWidth + gap);

    track.style.transform = `translateX(-${offset}px)`;

    if (prevBtn) prevBtn.disabled = currentSlide <= 0;
    if (nextBtn) nextBtn.disabled = currentSlide >= maxSlide || maxSlide === 0;

    if (pagination) {
      const totalPages = maxSlide + 1;
      pagination.innerHTML = "";
      if (totalPages > 1) {
        for (let i = 0; i < totalPages; i++) {
          const dot = document.createElement("button");
          dot.type = "button";
          dot.className = `slider-dot ${i === currentSlide ? "is-active" : ""}`;
          dot.setAttribute("aria-label", `Slide to card ${i + 1}`);
          dot.addEventListener("click", () => {
            currentSlide = i;
            updateSlidePosition();
          });
          pagination.appendChild(dot);
        }
      }
    }
  };

  if (track) {
    if (prevBtn) {
      prevBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (currentSlide > 0) {
          currentSlide--;
          updateSlidePosition();
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        currentSlide++;
        updateSlidePosition();
      });
    }

    // Touch swipe support
    let touchStartX = 0;
    track.addEventListener("touchstart", (e) => {
      touchStartX = e.touches[0].clientX;
    }, { passive: true });

    track.addEventListener("touchend", (e) => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (diff > 45) {
        currentSlide++;
        updateSlidePosition();
      } else if (diff < -45) {
        currentSlide--;
        updateSlidePosition();
      }
    }, { passive: true });

    // Mouse drag swipe support
    let mouseStartX = 0;
    let isMouseDown = false;
    track.addEventListener("mousedown", (e) => {
      if (e.button !== 0) return;
      mouseStartX = e.clientX;
      isMouseDown = true;
      hasSliderDragged = false;
    });

    window.addEventListener("mouseup", (e) => {
      if (!isMouseDown) return;
      isMouseDown = false;
      const diff = mouseStartX - e.clientX;
      if (Math.abs(diff) > 8) {
        hasSliderDragged = true;
        setTimeout(() => { hasSliderDragged = false; }, 60);
      }
      if (diff > 50) {
        currentSlide++;
        updateSlidePosition();
      } else if (diff < -50) {
        currentSlide--;
        updateSlidePosition();
      }
    });

    window.addEventListener("resize", updateSlidePosition);
    window.addEventListener("load", updateSlidePosition);
    setTimeout(updateSlidePosition, 50);
    setTimeout(updateSlidePosition, 200);
  }

  if (filterButtons.length && productCards.length) {
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-filter") || "all";
        filterButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        productCards.forEach((card) => {
          const category = card.getAttribute("data-category") || "";
          const show = filter === "all" || category.split(" ").includes(filter);
          card.classList.toggle("is-hidden", !show);
        });

        currentSlide = 0;
        updateSlidePosition();
      });
    });
  }

  // Scroll reveal
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in-view"));
  }

  // Smooth, non-glitchy Apple TV 3D tilt + specular sheen for all cards
  const supportsHover = window.matchMedia("(hover: hover)").matches;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cards3d = document.querySelectorAll(
    ".hero-panel, .product-card, .platform-panel, .platform-card, .workflow-step, .address-card, .person-card, .blog-card, .featured-post, .info-card"
  );

  if (supportsHover && !prefersReducedMotion && cards3d.length) {
    cards3d.forEach((card) => {
      card.classList.add("card-3d");

      let lightEl = card.querySelector(".hero-panel-light, .card-3d-light");
      if (!lightEl) {
        lightEl = document.createElement("div");
        lightEl.className = "card-3d-light";
        lightEl.setAttribute("aria-hidden", "true");
        card.appendChild(lightEl);
      }

      let rafId = null;
      let latestEvent = null;
      const isHero = card.classList.contains("hero-panel");
      const maxTilt = isHero ? 7 : 5.5;
      const scaleVal = isHero ? 1.025 : 1.018;

      const updateTilt = () => {
        rafId = null;
        if (!latestEvent) return;
        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const x = Math.max(0, Math.min(rect.width, latestEvent.clientX - rect.left));
        const y = Math.max(0, Math.min(rect.height, latestEvent.clientY - rect.top));
        const px = x / rect.width;
        const py = y / rect.height;

        const rotateY = (px - 0.5) * (maxTilt * 2);
        const rotateX = (0.5 - py) * (maxTilt * 2);
        const angle = (Math.atan2(y - rect.height / 2, x - rect.width / 2) * 180) / Math.PI - 90;
        const intensity = isHero ? 0.34 : 0.28;

        card.style.transform = `perspective(1200px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(${scaleVal}, ${scaleVal}, ${scaleVal})`;
        lightEl.style.background = `linear-gradient(${angle.toFixed(1)}deg, rgba(255, 255, 255, ${(py * intensity).toFixed(3)}) 0%, rgba(255, 255, 255, 0) 65%)`;
      };

      card.addEventListener("mouseenter", () => {
        card.classList.add("is-tilting");
        lightEl.classList.add("light-on");
      });

      card.addEventListener("mousemove", (e) => {
        latestEvent = e;
        if (!rafId) {
          rafId = window.requestAnimationFrame(updateTilt);
        }
      });

      card.addEventListener("mouseleave", () => {
        latestEvent = null;
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        card.classList.remove("is-tilting");
        lightEl.classList.remove("light-on");
        card.style.transform = "perspective(1200px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
      });
    });
  }

  // Windows OS Window modal for product cards
  const winOverlay = document.getElementById("win-overlay");
  const winWindow = document.getElementById("win-window");
  const winTitlebar = document.getElementById("win-titlebar");
  const winTitle = document.getElementById("win-title");
  const winIframe = document.getElementById("win-iframe");
  const winDetailView = document.getElementById("win-detail-view");
  const winCloseBtn = document.querySelector(".win-close");
  const winMinBtn = document.querySelector(".win-minimize");
  const winMaxBtn = document.querySelector(".win-maximize");

  if (winOverlay && winWindow && winIframe && winDetailView) {
    let closeTimer = null;

    const resetWindowPosition = () => {
      winWindow.style.left = "";
      winWindow.style.top = "";
      winWindow.style.position = "";
    };

    const closeWinModal = (mode = "close") => {
      if (!winOverlay.classList.contains("is-open")) return;
      winOverlay.classList.add(mode === "minimize" ? "is-minimizing" : "is-closing");
      clearTimeout(closeTimer);
      closeTimer = setTimeout(() => {
        winOverlay.classList.remove("is-open", "is-closing", "is-minimizing");
        winOverlay.setAttribute("aria-hidden", "true");
        winWindow.classList.remove("is-maximized");
        resetWindowPosition();
        winIframe.classList.remove("is-active");
        winIframe.removeAttribute("src");
        winDetailView.classList.remove("is-active");
        winDetailView.innerHTML = "";
        document.body.style.overflow = "";
      }, 280);
    };

    const openWinModal = (card) => {
      if (hasSliderDragged) return;
      clearTimeout(closeTimer);
      winOverlay.classList.remove("is-closing", "is-minimizing");
      winWindow.classList.remove("is-maximized");
      resetWindowPosition();

      const titleText = card.getAttribute("data-window-title") || "Genetikode Viewer";
      const windowUrl = card.getAttribute("data-window-url");
      if (winTitle) winTitle.textContent = titleText;

      if (windowUrl) {
        winDetailView.classList.remove("is-active");
        winDetailView.innerHTML = "";
        winIframe.src = windowUrl;
        winIframe.classList.add("is-active");
      } else {
        winIframe.classList.remove("is-active");
        winIframe.removeAttribute("src");

        const badge = card.querySelector(".media-badge")?.textContent || "";
        const headingHTML = card.querySelector(".product-title")?.innerHTML || titleText;
        const subtitle = card.querySelector(".product-subtitle")?.textContent || "";
        const items = Array.from(card.querySelectorAll(".product-details li")).map(
          (li) => `<li>${li.textContent}</li>`
        );

        winDetailView.innerHTML = `
          <div class="win-detail-header">
            <div>
              <span class="win-detail-badge">${badge}</span>
              <h2 class="win-detail-title">${headingHTML}</h2>
              <p class="win-detail-sub">${subtitle}</p>
            </div>
            <a class="btn btn-primary" href="#contact" id="win-book-demo">Book a Demo</a>
          </div>
          <ul class="win-detail-list">${items.join("")}</ul>
        `;
        winDetailView.classList.add("is-active");

        const bookBtn = document.getElementById("win-book-demo");
        if (bookBtn) {
          bookBtn.addEventListener("click", () => closeWinModal("close"));
        }
      }

      winOverlay.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      window.requestAnimationFrame(() => {
        winOverlay.classList.add("is-open");
      });
    };

    document.querySelectorAll(".product-card").forEach((card) => {
      card.addEventListener("click", () => openWinModal(card));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openWinModal(card);
        }
      });
    });

    if (winCloseBtn) winCloseBtn.addEventListener("click", () => closeWinModal("close"));
    if (winMinBtn) winMinBtn.addEventListener("click", () => closeWinModal("minimize"));
    if (winMaxBtn) {
      winMaxBtn.addEventListener("click", () => {
        const maximized = winWindow.classList.toggle("is-maximized");
        if (maximized) resetWindowPosition();
      });
    }

    winOverlay.addEventListener("click", (e) => {
      if (e.target === winOverlay) closeWinModal("close");
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && winOverlay.classList.contains("is-open")) {
        closeWinModal("close");
      }
    });

    // Draggable Windows OS title bar
    if (winTitlebar) {
      let dragging = false;
      let startX = 0;
      let startY = 0;
      let origLeft = 0;
      let origTop = 0;

      winTitlebar.addEventListener("mousedown", (e) => {
        if (e.target.closest(".win-controls") || winWindow.classList.contains("is-maximized")) return;
        dragging = true;
        const rect = winWindow.getBoundingClientRect();
        winWindow.style.position = "fixed";
        winWindow.style.left = `${rect.left}px`;
        winWindow.style.top = `${rect.top}px`;
        startX = e.clientX;
        startY = e.clientY;
        origLeft = rect.left;
        origTop = rect.top;
      });

      window.addEventListener("mousemove", (e) => {
        if (!dragging) return;
        winWindow.style.left = `${origLeft + (e.clientX - startX)}px`;
        winWindow.style.top = `${origTop + (e.clientY - startY)}px`;
      });

      window.addEventListener("mouseup", () => {
        dragging = false;
      });
    }
  }

  // Contact form handling
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const nameInput = document.getElementById("contact-name");
      const emailInput = document.getElementById("contact-email");
      const orgInput = document.getElementById("contact-organization");
      const msgInput = document.getElementById("contact-message");
      const statusEl = contactForm.querySelector(".form-status");

      const name = nameInput ? nameInput.value.trim() : "";
      const email = emailInput ? emailInput.value.trim() : "";
      const org = orgInput ? orgInput.value.trim() : "";
      const message = msgInput ? msgInput.value.trim() : "";

      if (!name || !email || !message) {
        if (statusEl) {
          statusEl.textContent = "Please complete all required fields.";
        }
        return;
      }

      const subject = encodeURIComponent(`Genetikode Inquiry from ${name}${org ? ` (${org})` : ""}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nOrganization: ${org || "N/A"}\n\n${message}`);
      window.location.href = `mailto:info@genetikode.com?subject=${subject}&body=${body}`;

      if (statusEl) {
        statusEl.textContent = "Opening your email client to send your inquiry to info@genetikode.com.";
      }
    });
  }

  // Team detailed bio modal (Samreen Raeen)
  const bioModal = document.getElementById("bioModal");
  const samreenCard = document.getElementById("samreen-card");
  const bioModalClose = document.getElementById("bioModalClose");

  if (bioModal && samreenCard) {
    const openBioModal = () => {
      bioModal.setAttribute("aria-hidden", "false");
      samreenCard.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
      bioModal.classList.add("is-open");
      if (bioModalClose) bioModalClose.focus();
    };

    const closeBioModal = () => {
      bioModal.classList.remove("is-open");
      bioModal.setAttribute("aria-hidden", "true");
      samreenCard.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
      samreenCard.focus();
    };

    samreenCard.addEventListener("click", openBioModal);
    samreenCard.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openBioModal();
      }
    });

    if (bioModalClose) {
      bioModalClose.addEventListener("click", closeBioModal);
    }

    bioModal.addEventListener("click", (e) => {
      if (e.target === bioModal) {
        closeBioModal();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && bioModal.classList.contains("is-open")) {
        closeBioModal();
      }
    });
  }
});
