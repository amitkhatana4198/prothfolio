/* ============================================
   MAIN.JS — Interactions & Animations
   ============================================ */

document.addEventListener("DOMContentLoaded", () => {

  /* ---------------------------------------------
     1. LOADER
  --------------------------------------------- */
  const loader = document.getElementById("loader");
  const loaderFill = document.getElementById("loaderFill");
  const loaderPct = document.getElementById("loaderPct");

  let progress = 0;
  const loadInterval = setInterval(() => {
    progress += Math.random() * 18;
    if (progress >= 100) {
      progress = 100;
      clearInterval(loadInterval);
      setTimeout(() => {
        loader.classList.add("hidden");
        document.body.style.overflow = "auto";
        playHeroIntro();
      }, 300);
    }
    loaderFill.style.width = progress + "%";
    loaderPct.textContent = Math.floor(progress) + "%";
  }, 150);

  document.body.style.overflow = "hidden";

  /* ---------------------------------------------
     2. NAVBAR — scroll state + mobile toggle
  --------------------------------------------- */
  const navbar = document.getElementById("navbar");
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");

  window.addEventListener("scroll", () => {
    navbar.classList.toggle("scrolled", window.scrollY > 40);
  }, { passive: true });

  navToggle.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });
  navLinks.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => navLinks.classList.remove("open"))
  );

  /* ---------------------------------------------
     3. CUSTOM CURSOR + GLOW
  --------------------------------------------- */
  const cursorDot = document.getElementById("cursorDot");
  const cursorGlow = document.getElementById("cursorGlow");
  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (isFinePointer) {
    window.addEventListener("mousemove", (e) => {
      cursorDot.style.left = e.clientX + "px";
      cursorDot.style.top = e.clientY + "px";
      cursorGlow.style.left = e.clientX + "px";
      cursorGlow.style.top = e.clientY + "px";
    }, { passive: true });

    document.querySelectorAll("a, button, .magnetic, [data-tilt]").forEach((el) => {
      el.addEventListener("mouseenter", () => cursorDot.classList.add("hover"));
      el.addEventListener("mouseleave", () => cursorDot.classList.remove("hover"));
    });
  }

  /* ---------------------------------------------
     4. MAGNETIC BUTTONS
  --------------------------------------------- */
  if (isFinePointer && window.gsap) {
    document.querySelectorAll(".magnetic").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        gsap.to(btn, { x: x * 0.3, y: y * 0.3, duration: 0.3, ease: "power2.out" });
      });
      btn.addEventListener("mouseleave", () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.4, ease: "power3.out" });
      });
    });
  }

  /* ---------------------------------------------
     5. 3D TILT CARDS
  --------------------------------------------- */
  if (isFinePointer) {
    document.querySelectorAll("[data-tilt]").forEach((card) => {
      card.style.transformStyle = "preserve-3d";
      card.style.willChange = "transform";

      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        const rotateX = (y * -10).toFixed(2);
        const rotateY = (x * 10).toFixed(2);
        card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
      });

      card.addEventListener("mouseleave", () => {
        card.style.transform = "perspective(900px) rotateX(0) rotateY(0) translateY(0)";
      });
    });
  }

  /* ---------------------------------------------
     6. TYPING ANIMATION (Hero)
  --------------------------------------------- */
  const typedEl = document.getElementById("typedText");
  const phrases = ["Java Developer", "Web Developer", "DSA Enthusiast", "Problem Solver"];
  let phraseIdx = 0, charIdx = 0, deleting = false;

  function typeLoop() {
    const current = phrases[phraseIdx];

    if (!deleting) {
      typedEl.textContent = current.slice(0, charIdx + 1);
      charIdx++;
      if (charIdx === current.length) {
        deleting = true;
        setTimeout(typeLoop, 1400);
        return;
      }
    } else {
      typedEl.textContent = current.slice(0, charIdx - 1);
      charIdx--;
      if (charIdx === 0) {
        deleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
      }
    }
    setTimeout(typeLoop, deleting ? 45 : 85);
  }
  typeLoop();

  /* ---------------------------------------------
     7. HERO INTRO (GSAP timeline, plays after loader)
  --------------------------------------------- */
  function playHeroIntro() {
    if (!window.gsap) return;
    const tl = gsap.timeline();
    tl.to("#hero [data-reveal]", {
      opacity: 1,
      y: 0,
      duration: 1,
      ease: "power3.out",
      stagger: 0.12
    });
  }

  /* ---------------------------------------------
     8. SCROLL REVEALS (IntersectionObserver — lighter than ScrollTrigger for simple fades)
  --------------------------------------------- */
  const revealEls = document.querySelectorAll("[data-reveal]");
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("revealed");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -60px 0px" });

  revealEls.forEach((el) => {
    if (!el.closest("#hero")) revealObserver.observe(el);
  });

  /* ---------------------------------------------
     9. SKILL BARS — animate width on scroll into view
  --------------------------------------------- */
  const skillSection = document.getElementById("skills");
  let skillsAnimated = false;
  const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !skillsAnimated) {
        skillsAnimated = true;
        document.querySelectorAll(".skill-bar-fill").forEach((bar) => {
          bar.style.width = bar.dataset.width + "%";
        });
      }
    });
  }, { threshold: 0.3 });
  if (skillSection) skillObserver.observe(skillSection);

  /* ---------------------------------------------
     10. COUNTER ANIMATION (About stats)
  --------------------------------------------- */
  const counters = document.querySelectorAll(".stat-num");
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        let cur = 0;
        const step = Math.max(1, Math.ceil(target / 30));
        const tick = () => {
          cur += step;
          if (cur >= target) {
            el.textContent = target;
          } else {
            el.textContent = cur;
            requestAnimationFrame(tick);
          }
        };
        tick();
        counterObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach((c) => counterObserver.observe(c));

  /* ---------------------------------------------
     11. PAC-MAN MINI GRID RENDER (CSS grid simulation)
  --------------------------------------------- */
  const pacGrid = document.getElementById("pacGrid");
  const pacScoreEl = document.getElementById("pacScore");
  if (pacGrid) {
    const ROWS = 5, COLS = 11;
    const cells = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = document.createElement("div");
        const isWall = (r === 0 || r === ROWS - 1 || c === 0 || c === COLS - 1) && Math.random() > 0.6;
        cell.className = "pac-cell" + (isWall ? " wall" : " dot");
        pacGrid.appendChild(cell);
        cells.push(cell);
      }
    }
    let pacPos = 5;
    let score = 0;
    cells[pacPos].classList.add("pac");
    cells[pacPos].classList.remove("dot");

    setInterval(() => {
      cells[pacPos].classList.remove("pac");
      let next = pacPos + 1;
      if (next >= cells.length || cells[next].classList.contains("wall")) {
        next = Math.floor(Math.random() * cells.length);
      }
      if (cells[next].classList.contains("dot")) {
        cells[next].classList.remove("dot");
        score += 10;
        pacScoreEl.textContent = score;
      }
      cells[next].classList.add("pac");
      pacPos = next;
    }, 450);
  }

  /* ---------------------------------------------
     12. CONTACT FORM (front-end only — mailto fallback)
  --------------------------------------------- */
  const form = document.getElementById("contactForm");
  const formNote = document.getElementById("formNote");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("fname").value.trim();
      const email = document.getElementById("femail").value.trim();
      const msg = document.getElementById("fmsg").value.trim();

      const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
      const body = encodeURIComponent(`${msg}\n\n— ${name} (${email})`);
      window.location.href = `mailto:amitkhatana4198@gmail.com?subject=${subject}&body=${body}`;

      formNote.textContent = "Opening your mail client...";
      setTimeout(() => { formNote.textContent = ""; form.reset(); }, 3500);
    });
  }

  /* ---------------------------------------------
     13. RESUME DOWNLOAD BUTTON (placeholder — replace href with real PDF path)
  --------------------------------------------- */
  const resumeBtn = document.getElementById("resumeBtn");
  if (resumeBtn) {
    resumeBtn.addEventListener("click", (e) => {
      e.preventDefault();
      window.location.href = "assets/Amit_Khatana_Resume.pdf";
    });
  }

  /* ---------------------------------------------
     14. SMOOTH SCROLL for nav links (native anchor + offset)
  --------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const targetId = this.getAttribute("href");
      if (targetId.length > 1) {
        const target = document.querySelector(targetId);
        if (target) {
          e.preventDefault();
          const offset = 80;
          window.scrollTo({
            top: target.getBoundingClientRect().top + window.scrollY - offset,
            behavior: "smooth"
          });
        }
      }
    });
  });

});
