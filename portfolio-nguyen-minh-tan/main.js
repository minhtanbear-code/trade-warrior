(() => {
  const navbar = document.getElementById("navbar");
  const scrollProgress = document.getElementById("scrollProgress");
  const navLinks = Array.from(document.querySelectorAll(".tw-pill-nav a"));
  const sections = Array.from(document.querySelectorAll("section[data-theme-section]"));

  // 1. Adaptive Floating Glass Navbar (Light / Dark section detection like Trade Warrior)
  const updateScrollState = () => {
    const scrollY = window.scrollY;
    navbar?.classList.toggle("scrolled", scrollY > 24);

    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docH > 0 ? Math.min(100, (scrollY / docH) * 100) : 0;
    if (scrollProgress) scrollProgress.style.width = `${pct}%`;

    const probeY = scrollY + 120;
    let currentSection = sections[0];
    for (const sec of sections) {
      if (sec.offsetTop <= probeY) {
        currentSection = sec;
      }
    }

    if (currentSection) {
      const isDark = currentSection.getAttribute("data-theme-section") === "dark";
      navbar?.classList.toggle("is-dark", isDark);

      const id = currentSection.id;
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.dataset.section === id);
      });
    }
  };

  window.addEventListener("scroll", updateScrollState, { passive: true });
  updateScrollState();

  // 2. Print CV PDF
  document.getElementById("printCvBtn")?.addEventListener("click", () => {
    window.print();
  });

  // 3. Mobile menu
  const menuToggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");

  const closeMobileMenu = () => {
    mobileMenu?.classList.remove("open");
    mobileMenu?.setAttribute("aria-hidden", "true");
    menuToggle?.setAttribute("aria-expanded", "false");
  };

  menuToggle?.addEventListener("click", () => {
    const open = mobileMenu?.classList.toggle("open");
    mobileMenu?.setAttribute("aria-hidden", String(!open));
    menuToggle.setAttribute("aria-expanded", String(Boolean(open)));
  });

  mobileMenu?.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", closeMobileMenu);
  });

  // 4. Reveal animations & Stat counters
  const animateCounter = (el) => {
    const target = Number(el.dataset.target || 0);
    const suffix = el.dataset.suffix || "";
    const duration = 1100;
    const start = performance.now();

    const step = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = `${Math.round(target * eased)}${suffix}`;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        entry.target.querySelectorAll(".counter").forEach((c) => {
          if (!c.dataset.counted) {
            c.dataset.counted = "1";
            animateCounter(c);
          }
        });
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  // 5. Project Category Filter
  const projectBtns = document.querySelectorAll("#showcase .tw-filter-btn");
  const projectCards = document.querySelectorAll(".dark-project-card");

  projectBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      projectBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      projectCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("hidden", !match);
      });
    });
  });

  // 6. Awards Year Filter + Floating Cursor Preview + Lightbox
  const yearBtns = document.querySelectorAll("#awards .tw-filter-btn");
  const awardRows = document.querySelectorAll(".award-row");
  const floatingPreview = document.getElementById("floatingPreview");
  const floatingPreviewImg = document.getElementById("floatingPreviewImg");
  const awardsList = document.getElementById("awardsList");

  yearBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const yr = btn.dataset.year;
      yearBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      awardRows.forEach((row) => {
        const match = yr === "ALL" || row.dataset.year === yr;
        row.classList.toggle("hidden", !match);
      });
    });
  });

  awardsList?.addEventListener("mousemove", (e) => {
    if (!floatingPreview || window.innerWidth < 720) return;
    floatingPreview.style.transform = `translate(${e.clientX + 24}px, ${e.clientY - 100}px) rotate(2deg)`;
  });

  awardsList?.addEventListener("mouseleave", () => {
    floatingPreview?.classList.remove("visible");
  });

  // Lightbox
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");

  const closeLightbox = () => {
    lightbox?.classList.remove("open");
    lightbox?.setAttribute("aria-hidden", "true");
  };

  awardRows.forEach((row) => {
    row.addEventListener("mouseenter", () => {
      if (!floatingPreview || !floatingPreviewImg || window.innerWidth < 720) return;
      floatingPreviewImg.src = row.dataset.photo || "";
      floatingPreview.classList.add("visible");
    });

    row.addEventListener("click", () => {
      if (!lightbox) return;
      lightboxImg.src = row.dataset.photo || "";
      lightboxImg.alt = row.dataset.caption || "";
      lightboxCaption.textContent = row.dataset.caption || "";
      lightbox.classList.add("open");
      lightbox.setAttribute("aria-hidden", "false");
    });
  });

  document.getElementById("closeLightbox")?.addEventListener("click", closeLightbox);
  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // 7. Project Detail Modal
  const projectModal = document.getElementById("projectModal");
  const modalImage = document.getElementById("modalImage");
  const modalMeta = document.getElementById("modalMeta");
  const modalTitle = document.getElementById("modalTitle");
  const modalSummary = document.getElementById("modalSummary");
  const modalImpact = document.getElementById("modalImpact");

  const closeProjectModal = () => {
    projectModal?.classList.remove("open");
    projectModal?.setAttribute("aria-hidden", "true");
  };

  document.querySelectorAll(".open-project").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!projectModal) return;
      modalImage.src = btn.dataset.image || "";
      modalImage.alt = btn.dataset.title || "";
      modalMeta.textContent = btn.dataset.meta || "";
      modalTitle.textContent = btn.dataset.title || "";
      modalSummary.textContent = btn.dataset.summary || "";
      modalImpact.textContent = btn.dataset.impact || "";
      projectModal.classList.add("open");
      projectModal.setAttribute("aria-hidden", "false");
    });
  });

  document.getElementById("closeProjectModal")?.addEventListener("click", closeProjectModal);
  projectModal?.addEventListener("click", (e) => {
    if (e.target === projectModal) closeProjectModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeProjectModal();
      closeLightbox();
    }
  });

  // 8. Local Contact Form
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");

  contactForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("senderName")?.value.trim();
    if (formStatus) {
      formStatus.textContent = `Cảm ơn ${name || "bạn"}! Bản local đã ghi nhận thông điệp — hoặc liên hệ trực tiếp contact@tradewarrior.team.`;
    }
    contactForm.reset();
  });

  // 9. Dynamic year
  const yearEl = document.getElementById("yearNow");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
