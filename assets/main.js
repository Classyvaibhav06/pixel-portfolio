(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const root = document.documentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMac = /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);

  /* ------------------------------------------------------------------------
     Theme
     ------------------------------------------------------------------------ */

  const themeToggle = $("[data-theme-toggle]");
  const metaTheme = $("#meta-theme-color");
  const supportsReveal = typeof document.startViewTransition === "function";

  function syncThemeUI() {
    const theme = root.dataset.theme === "light" ? "light" : "dark";
    if (themeToggle) {
      themeToggle.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} theme`);
      themeToggle.setAttribute("aria-pressed", String(theme === "light"));
    }
    if (metaTheme) metaTheme.setAttribute("content", theme === "dark" ? "#0b1014" : "#f1f7f8");
  }

  function setTheme(theme) {
    root.dataset.theme = theme === "light" ? "light" : "dark";
    try {
      localStorage.setItem("theme", root.dataset.theme);
    } catch (e) {}
    syncThemeUI();
  }

  function toggleCenter() {
    if (!themeToggle) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const rect = themeToggle.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }

  function pulseToggle() {
    if (!themeToggle || reduced) return;
    themeToggle.classList.remove("is-pulsing");
    void themeToggle.offsetWidth;
    themeToggle.classList.add("is-pulsing");
    window.setTimeout(() => themeToggle.classList.remove("is-pulsing"), 800);
  }

  let themeSeq = 0;

  function toggleTheme(origin) {
    const next = root.dataset.theme === "light" ? "dark" : "light";
    const reveal =
      supportsReveal &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!reveal) {
      setTheme(next);
      pulseToggle();
      return;
    }

    const point = origin || toggleCenter();
    const maxDistance = Math.hypot(
      Math.max(point.x, window.innerWidth - point.x),
      Math.max(point.y, window.innerHeight - point.y)
    );
    // The mask's solid area ends at 90% of its radius, so size for that edge
    // to clear the farthest corner and leave a soft feathered rim.
    const radius = maxDistance / 0.9 + 80;

    root.style.setProperty("--vt-dx", `${Math.round(point.x - window.innerWidth / 2)}px`);
    root.style.setProperty("--vt-dy", `${Math.round(point.y - window.innerHeight / 2)}px`);
    root.style.setProperty("--vt-size", `${Math.ceil(radius * 2)}px`);
    root.classList.add("is-vt");

    const seq = ++themeSeq;
    const done = () => {
      if (seq !== themeSeq) return;
      root.classList.remove("is-vt");
      root.style.removeProperty("--vt-dx");
      root.style.removeProperty("--vt-dy");
      root.style.removeProperty("--vt-size");
      pulseToggle();
    };

    let transition;
    try {
      transition = document.startViewTransition(() => setTheme(next));
    } catch (error) {
      done();
      setTheme(next);
      return;
    }
    transition.finished.then(done, done);
  }

  syncThemeUI();
  themeToggle?.addEventListener("click", (event) => {
    const fromPointer = event.detail !== 0;
    toggleTheme(fromPointer ? { x: event.clientX, y: event.clientY } : undefined);
  });

  /* ------------------------------------------------------------------------
     Hero windmill loop
     ------------------------------------------------------------------------ */

  const bannerVideo = $("[data-banner-video]");
  const bannerToggle = $("[data-banner-toggle]");

  if (bannerVideo) {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const syncBannerLabel = () => {
      if (!bannerToggle) return;
      const paused = bannerVideo.paused;
      bannerToggle.textContent = paused ? "Play loop" : "Pause loop";
      bannerToggle.setAttribute("aria-pressed", String(paused));
    };

    const syncBannerMotion = () => {
      if (motionQuery.matches) {
        bannerVideo.pause();
      } else if (bannerVideo.paused) {
        const attempt = bannerVideo.play();
        if (attempt) attempt.catch(() => {});
      }
      syncBannerLabel();
    };

    if (bannerToggle) {
      bannerToggle.addEventListener("click", () => {
        if (bannerVideo.paused) {
          const attempt = bannerVideo.play();
          if (attempt) attempt.catch(() => {});
        } else {
          bannerVideo.pause();
        }
        syncBannerLabel();
      });
    }

    bannerVideo.addEventListener("play", syncBannerLabel);
    bannerVideo.addEventListener("pause", syncBannerLabel);

    if (!reduced) syncBannerMotion();
    syncBannerLabel();
    if (motionQuery.addEventListener) motionQuery.addEventListener("change", syncBannerMotion);
  }

  const plateSize = $("[data-plate-size]");
  const plateFrame = $(".plate-frame");

  if (bannerVideo && plateSize) {
    const measured = plateFrame || bannerVideo;
    const syncPlateSize = () => {
      const rect = measured.getBoundingClientRect();
      plateSize.textContent = `${Math.round(rect.width)} × ${Math.round(rect.height)}`;
    };

    syncPlateSize();
    if ("ResizeObserver" in window) {
      new ResizeObserver(syncPlateSize).observe(measured);
    } else {
      window.addEventListener("resize", syncPlateSize);
    }
  }

  /* ------------------------------------------------------------------------
     Avatar
     ------------------------------------------------------------------------ */

  const avatar = $("[data-avatar]");

  if (avatar) {
    let hovering = false;
    let hiTimer;

    const setLook = (x, y) => {
      avatar.style.setProperty("--av-look-x", `${x}px`);
      avatar.style.setProperty("--av-look-y", `${y}px`);
    };

    const blink = () => {
      avatar.classList.add("is-blinking");
      window.setTimeout(() => avatar.classList.remove("is-blinking"), 130);
      window.setTimeout(blink, 2400 + Math.random() * 3600);
    };

    const glance = () => {
      if (!hovering) {
        const px = [-1, 0, 0, 1][Math.floor(Math.random() * 4)];
        const py = [-1, 0, 0, 1][Math.floor(Math.random() * 4)];
        setLook(px, py);
        window.setTimeout(() => {
          if (!hovering) setLook(0, 0);
        }, 850);
      }
      window.setTimeout(glance, 3600 + Math.random() * 3200);
    };

    avatar.addEventListener("pointerenter", () => {
      hovering = true;
    });

    avatar.addEventListener("pointermove", (event) => {
      if (reduced) return;
      const rect = avatar.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      setLook(
        Math.max(-1, Math.min(1, Math.round(nx * 3))),
        Math.max(-1, Math.min(1, Math.round(ny * 3)))
      );
    });

    avatar.addEventListener("pointerleave", () => {
      hovering = false;
      setLook(0, 0);
    });

    avatar.addEventListener("click", () => {
      toast("Hey, good to see you.");
      avatar.classList.remove("is-hi");
      void avatar.offsetWidth;
      avatar.classList.add("is-hi");
      window.clearTimeout(hiTimer);
      hiTimer = window.setTimeout(() => avatar.classList.remove("is-hi"), 1500);
    });

    if (!reduced) {
      window.setTimeout(blink, 1700 + Math.random() * 1600);
      window.setTimeout(glance, 2600);
    }
  }

  /* ------------------------------------------------------------------------
     Little utilities
     ------------------------------------------------------------------------ */

  const toastEl = $("#toast");
  let toastTimer;

  function toast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2800);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(() => true).catch(() => fallbackCopy(text));
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (e) {
      return false;
    }
  }

  function copyEmail() {
    const email = "hello@alexrivera.dev";
    copyText(email).then((ok) => {
      toast(ok ? "Email copied. Talk soon." : `Copy failed. The address is ${email}`);
      if (!ok) return;
      $$("[data-copy]").forEach((btn) => {
        const label = $(".copy-label", btn);
        const icon = $("use", btn);
        const previous = label ? label.textContent : "";
        btn.classList.add("is-copied");
        if (label) label.textContent = "Copied";
        if (icon && icon.getAttribute("href") !== "#i-check") {
          icon.dataset.previousIcon = icon.getAttribute("href");
          icon.setAttribute("href", "#i-check");
        }
        setTimeout(() => {
          btn.classList.remove("is-copied");
          if (label) label.textContent = previous || "Copy";
          if (icon && icon.dataset.previousIcon) {
            icon.setAttribute("href", icon.dataset.previousIcon);
          }
        }, 1800);
      });
    });
  }

  $$("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", copyEmail);
  });

  // Demo links: avoid navigation, nudge the user to replace them.
  document.addEventListener("click", (event) => {
    const demo = event.target.closest("[data-demo]");
    if (!demo) return;
    event.preventDefault();
    toast("Demo link. Swap in your own URL inside index.html.");
  });

  /* ------------------------------------------------------------------------
     Live clock (Bengaluru)
     ------------------------------------------------------------------------ */

  const clockEl = $("[data-clock]");
  if (clockEl) {
    const formatter = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Kolkata",
    });
    const tick = () => {
      clockEl.textContent = formatter.format(new Date());
    };
    tick();
    setInterval(tick, 15000);
  }

  /* ------------------------------------------------------------------------
     Shortcut labels + keyboard shortcuts
     ------------------------------------------------------------------------ */

  if (!isMac) {
    $$("[data-cmd-key]").forEach((el) => {
      el.textContent = "Ctrl";
    });
  }

  document.addEventListener("keydown", (event) => {
    const target = event.target;
    const typing =
      target instanceof HTMLElement &&
      (target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" ||
        target.isContentEditable);

    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      openPalette();
      return;
    }

    if (event.key === "Escape" && paletteOpen) {
      event.preventDefault();
      closePalette();
      return;
    }

    if (typing) return;

    if (event.metaKey || event.ctrlKey || event.altKey) return;

    if (event.key.toLowerCase() === "d") {
      event.preventDefault();
      toggleTheme();
    }
  });

  /* ------------------------------------------------------------------------
     Header progress + shadow
     ------------------------------------------------------------------------ */

  const header = $("#site-header");
  const progress = $("[data-scroll-progress]");

  function onScroll() {
    const top = window.scrollY || document.documentElement.scrollTop;
    if (header) header.classList.toggle("is-scrolled", top > 6);
    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, top / max) : 0;
      progress.style.transform = `scaleX(${ratio})`;
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ------------------------------------------------------------------------
     Scroll spy
     ------------------------------------------------------------------------ */

  const navLinks = $$("[data-nav]");
  const sections = $$("#top, #experience, #github, #projects, #writing, #explore, #contact");

  const navForSection = (id) => {
    if (id === "experience") return "experience";
    if (id === "projects" || id === "github" || id === "explore") return "projects";
    if (id === "writing") return "writing";
    if (id === "contact") return "contact";
    return "top";
  };

  const setActiveNav = (active) => {
    navLinks.forEach((link) => link.classList.toggle("is-active", link.dataset.nav === active));
  };

  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < 24) {
          setActiveNav("top");
          return;
        }
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          setActiveNav(navForSection(entry.target.id));
        });
      },
      { rootMargin: "-32% 0px -60% 0px", threshold: 0 }
    );
    sections.forEach((section) => spy.observe(section));
  }

  /* ------------------------------------------------------------------------
     Reveal on scroll
     ------------------------------------------------------------------------ */

  const revealTargets = $$("[data-reveal], .stat, .timeline-item, .project, .post, .explore-row");

  if ("IntersectionObserver" in window && revealTargets.length && !reduced) {
    revealTargets.forEach((el) => el.classList.add("reveal"));

    $$(".timeline, .projects, .post-list, .explore, .stats").forEach((parent) => {
      Array.from(parent.children).forEach((child, i) => {
        if (child.classList.contains("reveal")) {
          child.style.transitionDelay = `${Math.min(i * 55, 220)}ms`;
        }
      });
    });

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          el.classList.add("in");
          revealObserver.unobserve(el);
          setTimeout(() => {
            el.classList.remove("reveal", "in");
            el.style.transitionDelay = "";
          }, 1000);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -36px 0px" }
    );

    revealTargets.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     Count-up stats
     ------------------------------------------------------------------------ */

  const counters = $$("[data-count]");

  if (counters.length) {
    const runCounter = (el) => {
      const target = parseFloat(el.dataset.count || "0");
      const suffix = el.dataset.suffix || "";
      const decimals = (String(target).split(".")[1] || "").length;

      if (reduced) {
        el.textContent = `${target.toFixed(decimals)}${suffix}`;
        return;
      }

      const duration = 950;
      const started = performance.now();

      const step = (now) => {
        const t = Math.min(1, (now - started) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = `${(target * eased).toFixed(decimals)}${suffix}`;
        if (t < 1) requestAnimationFrame(step);
        else el.textContent = `${target.toFixed(decimals)}${suffix}`;
      };

      requestAnimationFrame(step);
    };

    if ("IntersectionObserver" in window && !reduced) {
      const counterObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            runCounter(entry.target);
            counterObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.6 }
      );
      counters.forEach((el) => counterObserver.observe(el));
    } else {
      counters.forEach(runCounter);
    }
  }

  /* ------------------------------------------------------------------------
     Banner fireflies
     ------------------------------------------------------------------------ */

  const particleWrap = $("[data-particles]");
  if (particleWrap && !reduced) {
    const colors = ["var(--p1)", "var(--p2)", "var(--p3)", "var(--p4)"];
    for (let i = 0; i < 16; i += 1) {
      const particle = document.createElement("span");
      particle.className = "banner-particle";
      particle.style.setProperty("--s", `${(Math.random() * 2.4 + 1.4).toFixed(1)}px`);
      particle.style.setProperty("--dx", `${(Math.random() * 70 - 35).toFixed(0)}px`);
      particle.style.setProperty("--dur", `${(Math.random() * 10 + 10).toFixed(1)}s`);
      particle.style.setProperty("--delay", `${(-Math.random() * 20).toFixed(1)}s`);
      particle.style.setProperty("--o", `${(Math.random() * 0.45 + 0.35).toFixed(2)}`);
      particle.style.setProperty("--c", colors[i % colors.length]);
      particle.style.left = `${(Math.random() * 94 + 3).toFixed(1)}%`;
      particleWrap.appendChild(particle);
    }
  }

  /* ------------------------------------------------------------------------
     The eye follows the pointer
     ------------------------------------------------------------------------ */

  const brandEye = $(".site-header .brand-eye");
  const pupil = brandEye ? $(".eye-pupil", brandEye) : null;
  let eyeFrame;

  if (brandEye && pupil && !reduced) {
    document.addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerType === "touch") return;
        cancelAnimationFrame(eyeFrame);
        eyeFrame = requestAnimationFrame(() => {
          const rect = brandEye.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const dx = Math.max(-2.2, Math.min(2.2, (event.clientX - cx) / 22));
          const dy = Math.max(-2, Math.min(2, (event.clientY - cy) / 22));
          pupil.setAttribute("transform", `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`);
        });
      },
      { passive: true }
    );

    document.addEventListener("pointerleave", () => {
      pupil.removeAttribute("transform");
    });
  }

  /* ------------------------------------------------------------------------
     Footer year
     ------------------------------------------------------------------------ */

  $$("[data-year]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  /* ------------------------------------------------------------------------
     GitHub-ish contribution heatmap
     ------------------------------------------------------------------------ */

  const heatGrid = $("[data-heat-grid]");
  const heatMonths = $("[data-heat-months]");
  const totalEl = $("[data-gh-total]");
  const streakEl = $("[data-gh-streak]");

  function mulberry32(seed) {
    let a = seed;
    return function random() {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  if (heatGrid) {
    const WEEK_COUNT = 53;
    const rand = mulberry32(20260214);
    const now = new Date();
    now.setHours(12, 0, 0, 0);

    const end = new Date(now);
    end.setDate(end.getDate() + (6 - end.getDay()));
    const start = new Date(end);
    start.setDate(start.getDate() - (WEEK_COUNT * 7 - 1));
    // Align the first column to Sunday so weekday rows line up.
    start.setDate(start.getDate() - start.getDay());

    const cells = [];
    const countsByLevel = [0, 1, 3, 6, 9];

    for (let i = 0; i < WEEK_COUNT * 7; i += 1) {
      const day = new Date(start);
      day.setDate(start.getDate() + i);
      const future = day > now;
      const weekend = day.getDay() === 0 || day.getDay() === 6;
      let level = 0;

      if (!future) {
        const roll = rand() + (weekend ? 0.12 : 0);
        if (roll < 0.3) level = 0;
        else if (roll < 0.56) level = 1;
        else if (roll < 0.78) level = 2;
        else if (roll < 0.93) level = 3;
        else level = 4;
        if (rand() < 0.05) level = 4;
      }

      let count = 0;
      if (level > 0) {
        const base = countsByLevel[level];
        count = base + Math.floor(rand() * (base + 2));
        if (weekend) count = Math.max(1, Math.round(count * 0.65));
      }

      cells.push({ day, future, level, count, week: Math.floor(i / 7), weekday: day.getDay() });
    }

    // Make the recent days look alive for the demo.
    let recent = 0;
    for (let i = cells.length - 1; i >= 0 && recent < 13; i -= 1) {
      const cell = cells[i];
      if (cell.future) continue;
      cell.level = 1 + Math.floor(rand() * 3);
      cell.count = 2 + Math.floor(rand() * 8);
      recent += 1;
    }

    let total = 0;
    let streak = 0;
    let counted = true;

    cells.forEach((cell) => {
      if (!cell.future) total += cell.count;
    });

    for (let i = cells.length - 1; i >= 0; i -= 1) {
      const cell = cells[i];
      if (cell.future) continue;
      if (cell.count > 0 && counted) streak += 1;
      else counted = false;
    }

    const fragment = document.createDocumentFragment();

    cells.forEach((cell) => {
      const el = document.createElement("div");
      el.className = "heat-cell";
      el.style.gridColumn = String(cell.week + 1);
      el.style.gridRow = String(cell.weekday + 1);

      if (cell.future) {
        el.classList.add("is-future");
      } else {
        el.dataset.level = String(cell.level);
        const dateLabel = cell.day.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });
        const label = `${cell.count} contribution${cell.count === 1 ? "" : "s"} on ${dateLabel}`;
        el.title = label;
        el.setAttribute("aria-label", label);
      }

      fragment.appendChild(el);
    });

    heatGrid.appendChild(fragment);
    heatGrid.setAttribute(
      "aria-label",
      `${total.toLocaleString("en-US")} contributions in the last year. Current streak ${streak} days.`
    );

    if (totalEl) totalEl.textContent = total.toLocaleString("en-US");
    if (streakEl) streakEl.textContent = String(streak);

    if (heatMonths) {
      const monthFragment = document.createDocumentFragment();
      let lastMonth = -1;

      for (let week = 0; week < WEEK_COUNT; week += 1) {
        const firstDay = cells[week * 7].day;
        const month = firstDay.getMonth();
        if (firstDay.getDate() <= 7 && month !== lastMonth) {
          const label = document.createElement("span");
          label.textContent = firstDay.toLocaleDateString("en-US", { month: "short" });
          label.dataset.week = String(week);
          monthFragment.appendChild(label);
          lastMonth = month;
        }
      }

      heatMonths.appendChild(monthFragment);

      // The calendar columns stretch to the sheet's measure, so month
      // labels are placed from the rendered cell width rather than a constant.
      const placeMonths = () => {
        const firstCell = heatGrid.querySelector(".heat-cell");
        if (!firstCell) return;
        const cellWidth = firstCell.getBoundingClientRect().width;
        const gap = parseFloat(getComputedStyle(heatGrid).columnGap) || 0;
        heatMonths.querySelectorAll("[data-week]").forEach((label) => {
          label.style.left = `${Number(label.dataset.week) * (cellWidth + gap)}px`;
        });
      };

      placeMonths();
      if ("ResizeObserver" in window) {
        new ResizeObserver(placeMonths).observe(heatGrid);
      } else {
        window.addEventListener("resize", placeMonths);
      }
    }
  }

  /* ------------------------------------------------------------------------
     Command palette
     ------------------------------------------------------------------------ */

  const backdrop = $("#palette");
  const paletteInput = $("#palette-input");
  const paletteList = $("#palette-list");
  let paletteOpen = false;
  let lastFocused = null;
  let flatItems = [];
  let activeIndex = 0;

  const paletteGroups = [
    {
      label: "Jump to",
      items: [
        { label: "Home", hint: "Top", icon: "i-home", href: "#top" },
        { label: "Experience", hint: "01", icon: "i-command", href: "#experience" },
        { label: "GitHub activity", hint: "02", icon: "i-activity", href: "#github" },
        { label: "Projects", hint: "03", icon: "i-folder", href: "#projects" },
        { label: "Writing", hint: "04", icon: "i-pen", href: "#writing" },
        { label: "More to explore", hint: "05", icon: "i-globe", href: "#explore" },
        { label: "Contact", hint: "Say hi", icon: "i-mail", href: "#contact" },
      ],
    },
    {
      label: "Elsewhere",
      items: [
        {
          label: "GitHub profile",
          hint: "@alexrivera",
          icon: "i-github",
          href: "https://github.com/alexrivera",
        },
        {
          label: "X / Twitter",
          hint: "@alexrivera",
          icon: "i-x",
          href: "https://x.com/alexrivera",
        },
        {
          label: "LinkedIn",
          hint: "Connect",
          icon: "i-linkedin",
          href: "https://www.linkedin.com/",
        },
      ],
    },
    {
      label: "Actions",
      items: [
        { label: "Toggle light / dark theme", hint: "D", icon: "i-moon", action: "toggle-theme" },
        { label: "Copy email address", hint: "hello@alexrivera.dev", icon: "i-copy", action: "copy-email" },
      ],
    },
  ];

  function renderPalette(query = "") {
    if (!paletteList) return;
    const q = query.trim().toLowerCase();
    paletteList.innerHTML = "";
    flatItems = [];

    paletteGroups.forEach((group) => {
      const matches = group.items.filter((item) => {
        const haystack = `${item.label} ${item.hint || ""}`.toLowerCase();
        return haystack.includes(q);
      });

      if (!matches.length) return;

      const label = document.createElement("li");
      label.className = "palette-label";
      label.textContent = group.label;
      label.setAttribute("aria-hidden", "true");
      paletteList.appendChild(label);

      matches.forEach((item) => {
        const li = document.createElement("li");
        li.className = "palette-item";
        li.setAttribute("role", "option");
        li.setAttribute("aria-selected", "false");

        const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        icon.setAttribute("class", "icon pi-icon");
        icon.setAttribute("aria-hidden", "true");
        const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
        use.setAttribute("href", `#${item.icon}`);
        icon.appendChild(use);

        const labelSpan = document.createElement("span");
        labelSpan.className = "pi-label";
        labelSpan.textContent = item.label;

        const hintSpan = document.createElement("span");
        hintSpan.className = "pi-hint";
        hintSpan.textContent = item.hint || "";

        li.append(icon, labelSpan, hintSpan);

        const entry = { item, el: li };
        const index = flatItems.length;
        flatItems.push(entry);

        li.addEventListener("mousemove", () => {
          if (activeIndex !== index) {
            activeIndex = index;
            paintActive();
          }
        });
        li.addEventListener("click", () => chooseItem(item));

        paletteList.appendChild(li);
      });
    });

    if (!flatItems.length) {
      const empty = document.createElement("li");
      empty.className = "palette-empty";
      empty.textContent = "No results. Try “projects”, “writing”, or “email”.";
      paletteList.appendChild(empty);
    }

    activeIndex = 0;
    paintActive();
  }

  function paintActive() {
    flatItems.forEach((entry, i) => {
      const isActive = i === activeIndex;
      entry.el.classList.toggle("is-active", isActive);
      entry.el.setAttribute("aria-selected", String(isActive));
    });
    const current = flatItems[activeIndex];
    if (current) current.el.scrollIntoView({ block: "nearest" });
  }

  function chooseItem(item) {
    closePalette();
    if (item.action === "copy-email") {
      copyEmail();
      return;
    }
    if (item.action === "toggle-theme") {
      const next = root.dataset.theme === "light" ? "dark" : "light";
      // Let the palette finish closing so the bloom isn't queued behind it.
      window.setTimeout(() => {
        toggleTheme({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
      }, 200);
      toast(`${next === "light" ? "Light" : "Dark"} mode on`);
      return;
    }
    if (item.href && item.href.startsWith("#")) {
      const target = document.getElementById(item.href.slice(1));
      if (target) target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      try {
        history.replaceState(null, "", item.href);
      } catch (e) {}
      return;
    }
    if (item.href) window.open(item.href, "_blank", "noopener");
  }

  function openPalette() {
    if (!backdrop || paletteOpen) return;
    paletteOpen = true;
    lastFocused = document.activeElement;
    backdrop.hidden = false;
    if (paletteInput) paletteInput.value = "";
    renderPalette("");
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => {
      backdrop.classList.add("is-open");
      paletteInput?.focus();
    });
  }

  function closePalette() {
    if (!backdrop || !paletteOpen) return;
    paletteOpen = false;
    backdrop.classList.remove("is-open");
    document.body.style.overflow = "";
    setTimeout(() => {
      backdrop.hidden = true;
    }, 180);
    if (lastFocused instanceof HTMLElement) lastFocused.focus({ preventScroll: true });
  }

  $$("[data-open-palette]").forEach((btn) => {
    btn.addEventListener("click", openPalette);
  });

  if (backdrop) {
    backdrop.addEventListener("click", (event) => {
      if (event.target === backdrop) closePalette();
    });

    backdrop.addEventListener("keydown", (event) => {
      if (event.key === "Tab") {
        event.preventDefault();
        paletteInput?.focus();
      }
    });
  }

  if (paletteInput) {
    paletteInput.addEventListener("input", () => renderPalette(paletteInput.value));

    paletteInput.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        if (!flatItems.length) return;
        activeIndex = (activeIndex + 1) % flatItems.length;
        paintActive();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        if (!flatItems.length) return;
        activeIndex = (activeIndex - 1 + flatItems.length) % flatItems.length;
        paintActive();
      } else if (event.key === "Enter") {
        event.preventDefault();
        const current = flatItems[activeIndex];
        if (current) chooseItem(current.item);
      }
    });
  }
})();
