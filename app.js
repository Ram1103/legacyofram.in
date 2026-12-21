/* ==========================================================================
   hi i am RAM — INTERACTIVE STORYBOARD ENGINE
   Exact Flow: Black Void -> Light-Year Warp -> Dim Lamp Flood -> White World
   ========================================================================== */

(() => {
  "use strict";

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let soundOn = true;
  let energy = 0.15;
  let current = 0;
  let busy = false;

  const html = document.documentElement;
  const metaTheme = document.getElementById("meta-theme");
  const beats = Array.from(document.querySelectorAll(".beat"));
  const backBtn = document.getElementById("back-btn");
  const soundBtn = document.getElementById("sound-btn");
  const lampBloom = document.getElementById("lamp-bloom");
  const srLive = document.getElementById("sr-live");

  /* ------------------------------------------------------------------------
     0. BUTTER.VIDEO-STYLE KINETIC WORD STAGGER ([data-butter])
     ------------------------------------------------------------------------ */
  function initButterText() {
    document.querySelectorAll("[data-butter]").forEach((el) => {
      let wordIdx = 0;
      const walk = (node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          const text = node.textContent;
          if (!text || !text.trim()) return;
          const frag = document.createDocumentFragment();
          text.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(part));
            } else {
              const span = document.createElement("span");
              span.className = "bw";
              span.style.setProperty("--wi", String(wordIdx++));
              span.textContent = part;
              frag.appendChild(span);
            }
          });
          node.parentNode.replaceChild(frag, node);
        } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName !== "BR") {
          Array.from(node.childNodes).forEach(walk);
        }
      };
      Array.from(el.childNodes).forEach(walk);
    });
  }
  initButterText();

  /* ------------------------------------------------------------------------
     1. SUBTLE WEB AUDIO SYNTHESIZER
     ------------------------------------------------------------------------ */
  const Sound = (() => {
    let ctx = null;

    function get() {
      if (!soundOn) return null;
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
      }
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      return ctx;
    }

    function tone(freq, dur = 0.14, type = "sine", peak = 0.035, delay = 0, to = null) {
      const a = get();
      if (!a) return;
      energy = Math.min(1, energy + 0.55);
      const t = a.currentTime + delay;
      const o = a.createOscillator();
      const g = a.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(a.destination);
      o.start(t);
      o.stop(t + dur + 0.04);
    }

    return {
      tap() {
        tone(540, 0.09, "sine", 0.028);
      },
      card() {
        tone(440, 0.11, "triangle", 0.026, 0, 587.33);
      },
      lightYear() {
        tone(82.41, 1.5, "sawtooth", 0.028, 0, 220);
        tone(164.81, 1.4, "triangle", 0.032, 0.05, 329.63);
        tone(329.63, 1.2, "sine", 0.026, 0.14, 659.25);
      },
      lampFlood() {
        // Tactile switch click + warm luminous sunrise chord
        tone(980, 0.04, "square", 0.025);
        [261.63, 329.63, 392.0, 493.88, 587.33].forEach((f, i) => {
          tone(f, 1.15, "sine", 0.03, 0.06 + i * 0.05);
        });
      },
      brew(pct) {
        tone(220 + pct * 3.2, 0.16, "sine", 0.035);
      },
      strike() {
        tone(240, 0.085, "triangle", 0.04, 0, 580);
      },
      chime() {
        tone(523.25, 0.13, "sine", 0.028, 0, 659.25);
      },
    };
  })();

  const eqBars = Array.from(document.querySelectorAll(".eq-bars i"));
  let eqClock = 0;
  (function eqLoop() {
    energy += (0.14 - energy) * 0.04;
    if (soundOn && !reduced) {
      eqClock += 0.1;
      eqBars.forEach((b, i) => {
        b.style.height = `${(2.5 + Math.abs(Math.sin(eqClock + i * 0.95)) * (4 + energy * 6)).toFixed(1)}px`;
      });
    }
    requestAnimationFrame(eqLoop);
  })();

  soundBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    soundOn = !soundOn;
    soundBtn.classList.toggle("is-on", soundOn);
    soundBtn.setAttribute("aria-pressed", String(soundOn));
    if (soundOn) Sound.tap();
  });

  /* ------------------------------------------------------------------------
     2. LIGHT-YEAR HYPERSPACE CANVAS (#lightyear-canvas)
     ------------------------------------------------------------------------ */
  const LightYear = (() => {
    const c = document.getElementById("lightyear-canvas");
    if (!c) return { burst() {}, calm() {} };
    const ctx = c.getContext("2d");

    const N = 220;
    const stars = [];
    let speed = 0.0009;
    let target = 0.0009;

    function spawn(s, rnd = false) {
      s.x = (Math.random() - 0.5) * 2.2;
      s.y = (Math.random() - 0.5) * 2.2;
      s.z = rnd ? Math.random() * 0.96 + 0.04 : 1;
      s.pz = s.z;
    }
    for (let i = 0; i < N; i++) {
      const s = {};
      spawn(s, true);
      stars.push(s);
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = window.innerWidth * dpr;
      c.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    window.addEventListener("resize", resize);
    resize();

    (function draw() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const f = Math.min(w, h) * 0.72;

      speed += (target - speed) * 0.07;

      // Trails during light-year burst, crisp dark clear otherwise
      ctx.fillStyle = speed > 0.012 ? "rgba(0, 0, 0, 0.24)" : "rgba(0, 0, 0, 0.92)";
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < N; i++) {
        const s = stars[i];
        s.pz = s.z;
        if (!reduced) {
          s.z -= speed;
          if (s.z <= 0.015) spawn(s, false);
        }
        const sx = cx + (s.x / s.z) * f;
        const sy = cy + (s.y / s.z) * f;
        const px = cx + (s.x / s.pz) * f;
        const py = cy + (s.y / s.pz) * f;
        if (sx < -40 || sx > w + 40 || sy < -40 || sy > h + 40) {
          if (!reduced) spawn(s, false);
          continue;
        }
        const d = 1 - s.z;
        if (speed > 0.008) {
          ctx.strokeStyle = `rgba(255, 255, 255, ${Math.min(0.95, d * 1.15)})`;
          ctx.lineWidth = Math.max(0.8, d * 2.2);
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(sx, sy);
          ctx.stroke();
        } else {
          ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.35, d * 0.42)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, Math.max(0.4, d * 1.1), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      requestAnimationFrame(draw);
    })();

    return {
      burst() {
        target = 0.072;
      },
      calm() {
        target = 0.0009;
      },
    };
  })();

  /* ------------------------------------------------------------------------
     2B. BEAT 0 — KINETIC PERSONAL BRAND MOTION REEL SEQUENCER
     ------------------------------------------------------------------------ */
  const KineticIntro = (() => {
    const beat0 = document.getElementById("beat-0");
    if (!beat0) return { start() {}, stop() {} };
    const scenes = Array.from(beat0.querySelectorAll(".ki-scene"));
    const TIMELINE = [
      { id: 0,  bg: "light", ms: 2100 }, // START: Moving Grid + Hey + waving hand
      { id: 1,  bg: "light", ms: 1350 }, // Match-cut: Grid expands + Ram portrait + I'm Ram|
      { id: 2,  bg: "light", ms: 1250 }, // Portrait continues + from Chennai
      { id: 3,  bg: "light", ms: 1350 }, // Portrait continues + Your (iris swells to black)
      { id: 4,  bg: "dark",  ms: 1850 }, // Match-cut: Graphic Eye opens, glances, blinks
      { id: 5,  bg: "light", ms: 1350 }, // Creative Engineer
      { id: 6,  bg: "light", ms: 1350 }, // Creative Designer
      { id: 7,  bg: "light", ms: 1350 }, // Creative Organizer
      { id: 8,  bg: "light", ms: 1450 }, // Creative Builder
      { id: 9,  bg: "light", ms: 1600 }, // Ramachandran A.
      { id: 10, bg: "dark",  ms: 1650 }, // RAM -> loops back into HEY + moving grid
    ];
    let step = 0;
    let timer = null;

    function apply(idx) {
      const s = TIMELINE[idx];
      beat0.dataset.kscene = String(s.id);
      beat0.dataset.kbg = s.bg;
      document.body.dataset.introBg = s.bg;
      if (metaTheme && current === 0) {
        metaTheme.content = s.bg === "light" ? "#ffffff" : "#050506";
      }
      scenes.forEach((el) => {
        const list = (el.dataset.ki || "").split(",").map(Number);
        const on = list.includes(s.id);
        el.classList.toggle("is-on", on);
      });
    }

    function tick() {
      apply(step);
      const wait = TIMELINE[step].ms;
      step = (step + 1) % TIMELINE.length;
      timer = setTimeout(tick, wait);
    }

    return {
      start() {
        this.stop();
        step = 0;
        if (reduced) {
          apply(0);
          return;
        }
        tick();
      },
      stop() {
        if (timer) {
          clearTimeout(timer);
          timer = null;
        }
      },
    };
  })();

  /* ------------------------------------------------------------------------
     3. CORE BEAT NAVIGATION
     ------------------------------------------------------------------------ */
  function announce(msg) {
    if (!srLive) return;
    srLive.textContent = "";
    requestAnimationFrame(() => (srLive.textContent = msg));
  }

  function showBeat(idx) {
    current = Math.max(0, Math.min(beats.length - 1, idx));
    document.body.dataset.beat = String(current);

    const active = beats[current];
    const world = active.dataset.world || "dark";
    html.dataset.world = world;
    if (metaTheme) metaTheme.content = world === "light" ? "#ffffff" : "#000000";

    beats.forEach((b, i) => {
      const on = i === current;
      b.hidden = !on;
      b.classList.remove("is-active");
    });

    if (backBtn) {
      backBtn.hidden = current === 0 || current === 1;
    }

    requestAnimationFrame(() => {
      active.classList.add("is-active");
      const h = active.querySelector("h1[tabindex='-1'], h2[tabindex='-1']");
      if (h) h.focus({ preventScroll: true });
    });

    if (current === 0) KineticIntro.start();
    else KineticIntro.stop();

    if (current !== 1) LightYear.calm();
    if (current === 9) requestAnimationFrame(() => Court.start());
    else Court.stop();
    announce(`Step ${current + 1} of ${beats.length}`);
  }

  // Special Beat 0 -> Beat 1 (Light Year Effect) -> Beat 2
  function triggerLightYear() {
    if (busy) return;
    busy = true;
    Sound.lightYear();
    showBeat(1);
    LightYear.burst();

    setTimeout(() => {
      LightYear.calm();
      showBeat(2);
      busy = false;
    }, reduced ? 200 : 1550);
  }

  // Special Beat 5 (Tactile Pull-Chain Lamp) -> Organic Volumetric Light Bloom -> Beat 6
  const dimLampBtn = document.getElementById("dim-lamp-btn");
  let lampDragging = false;
  let lampStartY = 0;
  let lampPull = 0;

  function syncLampOrigin() {
    if (!dimLampBtn || !lampBloom) return;
    const bulb = dimLampBtn.querySelector(".lamp-bulb");
    const r = (bulb || dimLampBtn).getBoundingClientRect();
    const xPct = ((r.left + r.width / 2) / Math.max(1, window.innerWidth)) * 100;
    const yPct = ((r.top + r.height / 2) / Math.max(1, window.innerHeight)) * 100;
    lampBloom.style.setProperty("--lx", `${xPct.toFixed(1)}%`);
    lampBloom.style.setProperty("--ly", `${yPct.toFixed(1)}%`);
  }

  function setLampPull(px) {
    lampPull = Math.max(0, Math.min(82, px));
    const ratio = Math.min(1, lampPull / 62);
    dimLampBtn?.style.setProperty("--pull", `${lampPull.toFixed(1)}px`);
    dimLampBtn?.style.setProperty("--glow", ratio.toFixed(3));
    if (lampBloom && !lampBloom.classList.contains("is-full")) {
      lampBloom.style.opacity = (ratio * 0.65).toFixed(3);
    }
  }

  function triggerLampFlood(fromManualPull = false) {
    if (busy || current !== 5) return;
    busy = true;
    syncLampOrigin();

    if (!fromManualPull && !reduced) {
      // Animate a crisp physical tug down on the chain, then spring back as the light flares!
      dimLampBtn?.style.setProperty("--pull", "42px");
      dimLampBtn?.style.setProperty("--glow", "0.75");
      setTimeout(() => {
        dimLampBtn?.style.setProperty("--pull", "0px");
        completeBloom();
      }, 220);
    } else {
      dimLampBtn?.style.setProperty("--pull", "0px");
      completeBloom();
    }
  }

  function completeBloom() {
    dimLampBtn?.classList.remove("is-pulling");
    dimLampBtn?.classList.add("is-bright");
    Sound.lampFlood();
    if (lampBloom) {
      lampBloom.classList.add("is-full");
    }

    setTimeout(() => {
      showBeat(6);
      setTimeout(() => {
        if (lampBloom) {
          lampBloom.classList.remove("is-full");
          lampBloom.style.opacity = "0";
        }
        dimLampBtn?.classList.remove("is-bright");
        dimLampBtn?.style.setProperty("--pull", "0px");
        dimLampBtn?.style.setProperty("--glow", "0");
        busy = false;
      }, 420);
    }, reduced ? 120 : 860);
  }

  // Real drag-to-pull on the lamp chain (mouse + touch) AND tap fallback
  dimLampBtn?.addEventListener("pointerdown", (e) => {
    if (busy || current !== 5) return;
    e.stopPropagation();
    syncLampOrigin();
    lampDragging = true;
    lampStartY = e.clientY;
    lampPull = 0;
    dimLampBtn.classList.add("is-pulling");
    dimLampBtn.setPointerCapture?.(e.pointerId);
  });

  dimLampBtn?.addEventListener("pointermove", (e) => {
    if (!lampDragging || busy) return;
    const dy = Math.max(0, e.clientY - lampStartY);
    setLampPull(dy * 0.85);
    if (lampPull >= 52) {
      lampDragging = false;
      triggerLampFlood(true);
    }
  });

  function finishLampDrag(e) {
    if (!lampDragging) return;
    lampDragging = false;
    dimLampBtn?.classList.remove("is-pulling");
    const dy = e ? Math.max(0, e.clientY - lampStartY) : 0;
    if (dy < 12) {
      // Quick tap on lamp -> auto-pull & brighten!
      triggerLampFlood(false);
    } else if (lampPull >= 36) {
      triggerLampFlood(true);
    } else {
      // Released early -> spring chain back up and dim light smoothly
      setLampPull(0);
    }
  }

  dimLampBtn?.addEventListener("pointerup", finishLampDrag);
  dimLampBtn?.addEventListener("pointercancel", () => {
    lampDragging = false;
    dimLampBtn?.classList.remove("is-pulling");
    setLampPull(0);
  });
  dimLampBtn?.addEventListener("click", (e) => e.stopPropagation());
  dimLampBtn?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      triggerLampFlood(false);
    }
  });

  // Tap ANYWHERE on every screen (Beats 0..9) to advance, cleanly ignoring interactive elements
  document.getElementById("story")?.addEventListener("click", (e) => {
    if (busy || !mentorDetail.hidden || isSubpageOpen()) return;
    if (e.target.closest("button, a, canvas, .md-sheet, .dim-lamp")) return;

    if (current === 0) {
      triggerLightYear();
    } else if (current === 5) {
      triggerLampFlood(false);
    } else if (current >= 2 && current <= 9) {
      Sound.tap();
      showBeat(current + 1);
    }
  });

  document.getElementById("mentors-next-btn")?.addEventListener("click", (e) => {
    e.stopPropagation();
    Sound.tap();
    showBeat(8);
  });

  document.getElementById("work-next-btn")?.addEventListener("click", (e) => {
    e.stopPropagation();
    Sound.tap();
    showBeat(9);
  });

  document.getElementById("play-next-btn")?.addEventListener("click", (e) => {
    e.stopPropagation();
    Sound.tap();
    showBeat(10);
  });

  document.getElementById("replay-story-btn")?.addEventListener("click", (e) => {
    e.stopPropagation();
    Sound.tap();
    showBeat(0);
  });

  backBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    if (busy) return;
    Sound.tap();
    // Skip Beat 1 (light-year transition) when stepping backward from Beat 2
    const prev = current === 2 ? 0 : current - 1;
    showBeat(prev);
  });

  /* ------------------------------------------------------------------------
     4. BEAT 7 — REAL MENTORS WALLET STACK & FULL-BLEED EXPAND DETAIL
     ------------------------------------------------------------------------ */
  const MENTORS = [
    {
      monogram: "KS",
      org: "KANA LABS",
      name: "Karthik Subramanian",
      role: "CEO & CO FOUNDER · KANA LABS",
      text: "Founder and CEO of Kana Labs, building multi chain Web3 infrastructure and DeFi products. Showed me what bold founder conviction, sharp product judgment, and relentless execution look like up close.",
      linkedin: "https://www.linkedin.com/search/results/all/?keywords=Karthik%20Subramanian%20Kana%20Labs",
    },
    {
      monogram: "BR",
      org: "BUILD2LEARN",
      name: "Bhavani Ravi",
      role: "INDEPENDENT CONTRACTOR · BUILD2LEARN",
      text: "Independent software engineer, AI consultant, Apache Airflow Champion, and creator of Build2Learn. Taught me to learn by shipping, share generously with communities, and turn curiosity into real software.",
      linkedin: "https://www.linkedin.com/in/bhavanicodes/",
    },
    {
      monogram: "AR",
      org: "NEW WORLD FOUNDRY",
      name: "Aneesha Reihana",
      role: "FOUNDER · NEW WORLD FOUNDRY & 1 ASSET EXCHANGE",
      text: "Founder of New World Foundry and 1 Asset Exchange, pioneering fintech, digital asset tokenization, and creative Web3 economies across Singapore and beyond. Pushed me to think bigger across tech, design, and global impact.",
      linkedin: "https://www.linkedin.com/search/results/all/?keywords=Aneesha%20Reihana",
    },
  ];

  const mentorDetail = document.getElementById("mentor-detail");
  const mdSheet = document.getElementById("md-sheet");
  const mdMonogram = document.getElementById("md-monogram");
  const mdOrg = document.getElementById("md-org");
  const mdRole = document.getElementById("md-role");
  const mdName = document.getElementById("md-name");
  const mdText = document.getElementById("md-text");
  const mdLinkedin = document.getElementById("md-linkedin");

  function openMentor(idx) {
    const m = MENTORS[idx];
    if (!m) return;
    Sound.card();
    mdSheet.dataset.color = String(idx);
    mdMonogram.textContent = m.monogram;
    if (mdOrg) mdOrg.textContent = m.org;
    mdRole.textContent = m.role;
    mdName.textContent = m.name;
    mdText.textContent = m.text;
    mdLinkedin.href = m.linkedin;
    mentorDetail.hidden = false;
  }

  function closeMentor() {
    Sound.tap();
    mentorDetail.hidden = true;
  }

  document.querySelectorAll(".w-card").forEach((card) => {
    card.addEventListener("click", () => openMentor(Number(card.dataset.mentor)));
  });

  document.getElementById("md-close")?.addEventListener("click", closeMentor);
  document.getElementById("md-done-btn")?.addEventListener("click", closeMentor);
  mentorDetail?.addEventListener("click", (e) => {
    if (e.target === mentorDetail) closeMentor();
  });

  /* ------------------------------------------------------------------------
     5. BEAT 8 — HORIZONTAL FANNED WORK CARD DECK + DEDICATED SUB-PAGES
     ------------------------------------------------------------------------ */
  const subPages = {
    0: document.getElementById("page-photo"),
    1: document.getElementById("page-projects"),
    3: document.getElementById("page-talks"),
  };

  function isSubpageOpen() {
    return Object.values(subPages).some((el) => el && !el.hidden);
  }

  function closeAllSubpages() {
    Object.values(subPages).forEach((el) => {
      if (el) el.hidden = true;
    });
  }

  function openSubpage(workIdx) {
    const page = subPages[workIdx];
    if (!page) return false;
    Sound.card();
    page.hidden = false;
    if (workIdx === 0) requestAnimationFrame(() => SebRing.layout());
    return true;
  }

  document.querySelectorAll("[data-close-sub]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      Sound.tap();
      closeAllSubpages();
    });
  });

  const fanCards = Array.from(document.querySelectorAll(".f-card"));
  let fanIdx = 0;

  function renderFan(activeIdx) {
    fanIdx = ((activeIdx % fanCards.length) + fanCards.length) % fanCards.length;
    fanCards.forEach((card) => {
      const i = Number(card.dataset.work);
      const order = (i - fanIdx + fanCards.length) % fanCards.length;
      card.dataset.order = String(order);
    });
  }

  fanCards.forEach((card) => {
    card.addEventListener("click", (e) => {
      e.stopPropagation();
      const i = Number(card.dataset.work);
      if (card.dataset.order === "0") {
        // Front card: open its dedicated full-screen page if it has one, else cycle!
        if (!openSubpage(i)) {
          Sound.card();
          renderFan(fanIdx + 1);
        }
      } else {
        Sound.card();
        renderFan(i);
      }
    });
  });

  renderFan(0);

  /* --- 5A. PHOTOGRAPHY PAGE (sebneil.com rotating orbital ring, NO arrows) --- */
  const SebRing = (() => {
    const ring = document.getElementById("seb-ring");
    const idxEl = document.getElementById("seb-index");
    const titleEl = document.getElementById("seb-title");
    const metaEl = document.getElementById("seb-meta");
    if (!ring) return { layout() {} };

    const SHOTS = [
      {
        title: "Chennai Golden Hour",
        meta: "35MM · PORTRAIT · CHENNAI",
        tag: "FRAME 01",
        img: "./assets/ram_prof.jpg",
        bg: "linear-gradient(145deg, #2b2119, #120e0b)",
      },
      {
        title: "Marina Dawn Light",
        meta: "COASTAL · MORNING RIDE · CHENNAI",
        tag: "FRAME 02",
        bg: "linear-gradient(155deg, #f39c6b 0%, #6f3b49 52%, #1a1826 100%)",
      },
      {
        title: "Monochrome Geometry",
        meta: "ARCHITECTURE · SHADOWS · 50MM",
        tag: "FRAME 03",
        bg: "linear-gradient(155deg, #d7dce3 0%, #5a616d 48%, #14161a 100%)",
      },
      {
        title: "Midnight Espresso Run",
        meta: "CAFE · LOW LIGHT · CHENNAI",
        tag: "FRAME 04",
        bg: "linear-gradient(155deg, #8b5a2b 0%, #3a2010 55%, #0e0906 100%)",
      },
      {
        title: "DevFest Backstage",
        meta: "GDG CHENNAI · COMMUNITY MOMENTS",
        tag: "FRAME 05",
        bg: "linear-gradient(155deg, #4285f4 0%, #1d3b75 52%, #0a1020 100%)",
      },
      {
        title: "East Coast Highway",
        meta: "BIKE RIDE · HORIZON · ECR",
        tag: "FRAME 06",
        bg: "linear-gradient(155deg, #34a88f 0%, #16494a 52%, #09181b 100%)",
      },
    ];

    let active = 0;
    const els = [];

    SHOTS.forEach((s, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "seb-shot";
      btn.setAttribute("aria-label", `Rotate to ${s.title}`);
      btn.innerHTML = `
        <span class="seb-art" style="background:${s.bg}">
          ${s.img ? `<img src="${s.img}" alt="${s.title}" />` : ""}
          <span class="seb-num">0${i + 1}</span>
          <span class="seb-tag">${s.tag}</span>
        </span>
      `;
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        Sound.card();
        if (i === active) active = (active + 1) % SHOTS.length;
        else active = i;
        layout();
      });
      ring.appendChild(btn);
      els.push(btn);
    });

    function layout() {
      const rect = ring.getBoundingClientRect();
      const rx = Math.min(200, (rect.width || 440) * 0.39);
      const ry = Math.min(130, (rect.height || 340) * 0.34);

      els.forEach((el, i) => {
        const rel = (i - active + SHOTS.length) % SHOTS.length;
        if (rel === 0) {
          el.classList.add("is-center");
          el.style.setProperty("--sx", "0px");
          el.style.setProperty("--sy", "0px");
          el.style.setProperty("--sr", "0deg");
          el.style.setProperty("--ss", "1.46");
          el.style.setProperty("--so", "1");
          el.style.setProperty("--sz", "10");
        } else {
          el.classList.remove("is-center");
          // Place remaining 5 shots symmetrically around the orbital ring
          const stepAngle = ((rel - 1) / (SHOTS.length - 1)) * Math.PI * 2 - Math.PI / 2;
          const x = Math.cos(stepAngle) * rx;
          const y = Math.sin(stepAngle) * ry;
          const rot = (x / Math.max(1, rx)) * 12;
          el.style.setProperty("--sx", `${x.toFixed(1)}px`);
          el.style.setProperty("--sy", `${y.toFixed(1)}px`);
          el.style.setProperty("--sr", `${rot.toFixed(1)}deg`);
          el.style.setProperty("--ss", "0.84");
          el.style.setProperty("--so", "0.78");
          el.style.setProperty("--sz", String(6 - rel));
        }
      });

      const cur = SHOTS[active];
      if (idxEl) idxEl.textContent = `0${active + 1} / 0${SHOTS.length}`;
      if (titleEl) titleEl.textContent = cur.title;
      if (metaEl) metaEl.textContent = cur.meta;
    }

    window.addEventListener("resize", () => {
      if (!subPages[0]?.hidden) layout();
    });
    layout();

    return { layout };
  })();

  /* --- 5B. DEV PROJECTS PAGE (heatbureau.com/projects studio showcase) --- */
  const PROJECTS = [
    {
      tag: "PRODUCTION SYSTEMS",
      glyph: "01",
      role: "SOFTWARE DEVELOPMENT ENGINEER · GEN DIGITAL INC",
      name: "Gen Digital Security",
      desc: "Building consumer security products at scale across the Gen Digital ecosystem, focusing on resilient architecture and invisible protection.",
      tags: ["Security", "Systems", "Full Stack", "Production"],
      link: "https://www.gendigital.com/",
      linkText: "Visit Gen Digital ↗",
    },
    {
      tag: "INTERACTIVE STORY",
      glyph: "02",
      role: "DESIGN & FRONTEND ENGINEERING · 2026",
      name: "legacyofram.in",
      desc: "A zero scroll interactive story portfolio built with custom canvas physics, Web Audio synthesis, tactile pull chain lighting, and zero dependencies.",
      tags: ["HTML5 Canvas", "Web Audio", "Motion Craft", "Cloudflare Pages"],
      link: "https://legacyofram.in/",
      linkText: "Live Site ↗",
    },
    {
      tag: "COMMUNITY TECH",
      glyph: "03",
      role: "LEAD ORGANIZER · GDG CHENNAI",
      name: "GDG Chennai Platform",
      desc: "Supporting developer experiences, workshop tooling, and community operations for DevFest Chennai, Google I/O Extended, and Build with AI.",
      tags: ["GDG Chennai", "DevFest", "Workshops", "Community"],
      link: "https://gdg.community.dev/gdg-chennai/",
      linkText: "GDG Chennai ↗",
    },
    {
      tag: "AI & PROTOTYPES",
      glyph: "04",
      role: "EXPERIMENTS · AGENTIC WORKFLOWS",
      name: "Agentic AI Lab",
      desc: "Rapid weekend experiments exploring AI engineering, agentic workflows, product teardowns, and modern browser primitives.",
      tags: ["Agentic AI", "Prototyping", "Product Teardowns"],
      link: "https://github.com/Ram1103",
      linkText: "GitHub (@Ram1103) ↗",
    },
  ];

  const projRows = Array.from(document.querySelectorAll(".proj-row"));
  const projVisual = document.getElementById("proj-visual");
  const pvTag = document.getElementById("pv-tag");
  const pvGlyph = document.getElementById("pv-glyph");
  const prRole = document.getElementById("pr-role");
  const prName = document.getElementById("pr-name");
  const prDesc = document.getElementById("pr-desc");
  const prTags = document.getElementById("pr-tags");
  const prLink = document.getElementById("pr-link");

  function selectProject(idx, sound = true) {
    const p = PROJECTS[idx];
    if (!p) return;
    if (sound) Sound.tap();
    projRows.forEach((r, i) => {
      const on = i === idx;
      r.classList.toggle("is-active", on);
      r.setAttribute("aria-selected", String(on));
    });
    if (projVisual) projVisual.dataset.p = String(idx);
    if (pvTag) pvTag.textContent = p.tag;
    if (pvGlyph) pvGlyph.textContent = p.glyph;
    if (prRole) prRole.textContent = p.role;
    if (prName) prName.textContent = p.name;
    if (prDesc) prDesc.textContent = p.desc;
    if (prTags) prTags.innerHTML = p.tags.map((t) => `<span class="pr-tag">${t}</span>`).join("");
    if (prLink) {
      prLink.href = p.link;
      prLink.textContent = p.linkText;
    }
  }

  projRows.forEach((r) => {
    const idx = Number(r.dataset.proj);
    r.addEventListener("click", () => selectProject(idx, true));
    r.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse") selectProject(idx, false);
    });
  });
  selectProject(0, false);

  /* --- 5C. TALKS & CONFERENCES PAGE (generaladmission.house kinetic tumbler) --- */
  const TALKS = [
    {
      foot: "CHENNAI · ANNUAL FLAGSHIP",
      desc: "Organizing and hosting Chennai’s flagship annual developer conference with talks, codelabs, and an unforgettable hallway track.",
      link: "https://gdg.community.dev/gdg-chennai/",
      linkText: "Explore GDG Chennai ↗",
    },
    {
      foot: "GOOGLE I/O EXTENDED · CHENNAI",
      desc: "Bringing Google I/O home to Chennai through community keynotes, panel moderation, and live builder discussions.",
      link: "https://gdg.community.dev/gdg-chennai/",
      linkText: "Chapter Archive ↗",
    },
    {
      foot: "WORKSHOPS · AI ENGINEERING",
      desc: "Running practical Build with AI and Build with Android workshops where developers ship working AI workflows together.",
      link: "https://www.linkedin.com/in/a-ramachandran/",
      linkText: "LinkedIn Highlights ↗",
    },
    {
      foot: "WEB3 · TECH · PRODUCT DESIGN",
      desc: "Speaking, attending, and exchanging perspectives across Web3, software engineering, and product design conferences.",
      link: "https://www.linkedin.com/in/a-ramachandran/",
      linkText: "Connect on LinkedIn ↗",
    },
  ];

  const gaRows = Array.from(document.querySelectorAll(".ga-row"));
  const gaTumblerTrack = document.getElementById("ga-tumbler-track");
  const gaIndexFoot = document.getElementById("ga-index-foot");
  const gaDesc = document.getElementById("ga-desc");
  const gaLink = document.getElementById("ga-link");

  function selectTalk(idx, sound = true) {
    const t = TALKS[idx];
    if (!t) return;
    if (sound) Sound.tap();
    gaRows.forEach((r, i) => {
      const on = i === idx;
      r.classList.toggle("is-active", on);
      r.setAttribute("aria-selected", String(on));
    });
    if (gaTumblerTrack) {
      gaTumblerTrack.style.transform = `translateY(-${idx * 25}%)`;
    }
    if (gaIndexFoot) gaIndexFoot.textContent = t.foot;
    if (gaDesc) gaDesc.textContent = t.desc;
    if (gaLink) {
      gaLink.href = t.link;
      gaLink.textContent = t.linkText;
    }
  }

  gaRows.forEach((r) => {
    const idx = Number(r.dataset.talk);
    r.addEventListener("click", () => selectTalk(idx, true));
    r.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse") selectTalk(idx, false);
    });
  });
  selectTalk(0, false);

  /* ------------------------------------------------------------------------
     5B. BEAT 9 — INTERACTIVE COFFEE CUP & PLAYABLE BADMINTON COURT
     ------------------------------------------------------------------------ */
  const playTabs = Array.from(document.querySelectorAll(".play-tab"));
  const playCols = Array.from(document.querySelectorAll(".play-col"));
  playTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const idx = Number(tab.dataset.play);
      Sound.tap();
      playTabs.forEach((t, i) => {
        const on = i === idx;
        t.classList.toggle("is-active", on);
        t.setAttribute("aria-selected", String(on));
      });
      playCols.forEach((c, i) => c.classList.toggle("is-mobile-on", i === idx));
      if (idx === 1 && current === 9) Court.start();
    });
  });

  const cupBtn = document.getElementById("cup-btn");
  const cupFill = document.getElementById("cup-fill");
  const cupSteam = document.getElementById("cup-steam");
  const cupStat = document.getElementById("cup-stat");
  const cupNote = document.getElementById("cup-note");
  const CUP_STEPS = [
    [0, "Tap to pour a shot. Half my best ideas started next to an espresso.", "Pour shot +"],
    [35, "First shot pulled. Ideas are warming up, give it another hit.", "Double shot +"],
    [70, "Golden crema locked in. Suddenly spotting three UX details in every app.", "Top it off +"],
    [100, "100% caffeinated. Officially ready for a long product & AI tangent.", "Fresh cup ↺"],
  ];
  let cupStep = 0;

  cupBtn?.addEventListener("click", () => {
    cupStep = (cupStep + 1) % CUP_STEPS.length;
    const [pct, note, label] = CUP_STEPS[cupStep];
    Sound.brew(pct);
    cupFill.style.height = `${Math.max(8, pct * 0.88)}%`;
    cupSteam.classList.toggle("is-on", pct >= 35);
    cupStat.textContent = `${pct}%`;
    cupNote.textContent = note;
    cupBtn.textContent = label;
  });

  const Court = (() => {
    const canvas = document.getElementById("court-canvas");
    const stat = document.getElementById("rally-stat");
    const badge = document.getElementById("court-badge");
    const note = document.getElementById("rally-note");
    const btn = document.getElementById("strike-btn");
    if (!canvas) return { start() {}, stop() {} };

    const ctx = canvas.getContext("2d");
    let raf = null;
    let live = false;
    let rally = 0;
    let best = 0;
    let ring = 0;
    const b = { x: 96, y: 64, vx: 2.6, vy: -2.2, trail: [] };

    function sync() {
      stat.textContent = `${rally} · BEST ${best}`;
      if (best >= 5 && badge.hidden) {
        badge.hidden = false;
        note.innerHTML = "<strong>5-shot rally!</strong> Standing rule: winner buys the coffee.";
        Sound.chime();
      }
    }

    function strike() {
      Sound.strike();
      ring = 1;
      rally += 1;
      if (rally > best) best = rally;
      const right = b.x < canvas.width / 2;
      b.vx = (right ? 1 : -1) * (2.9 + Math.random() * 1.1);
      b.vy = -(3.5 + Math.random() * 0.85);
      if (b.y > canvas.height - 20) b.y = canvas.height - 22;
      sync();
    }

    function draw() {
      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = "#0d241b";
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(14, h - 14);
      ctx.lineTo(w - 14, h - 14);
      ctx.stroke();

      ctx.strokeStyle = "rgba(255,255,255,0.75)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w / 2, h - 14);
      ctx.lineTo(w / 2, h - 60);
      ctx.stroke();

      if (ring > 0.02) {
        ctx.strokeStyle = `rgba(197, 240, 58, ${ring * 0.85})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 24 * (1.2 - ring * 0.5), 0, Math.PI * 2);
        ctx.stroke();
        ring *= 0.85;
      }

      if (b.trail.length > 1) {
        ctx.strokeStyle = "rgba(197, 240, 58, 0.55)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        b.trail.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
        ctx.stroke();
      }

      const ang = Math.atan2(b.vy, b.vx);
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(ang);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(-11, -5.5);
      ctx.lineTo(2, 0);
      ctx.lineTo(-11, 5.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#c5f03a";
      ctx.beginPath();
      ctx.arc(4, 0, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function loop() {
      if (!live) return;
      if (!reduced) {
        b.vy += 0.135;
        b.vx *= 0.996;
        b.x += b.vx;
        b.y += b.vy;
        b.trail.push({ x: b.x, y: b.y });
        if (b.trail.length > 16) b.trail.shift();

        if (b.x < 14) { b.x = 14; b.vx = Math.abs(b.vx) * 0.9; }
        else if (b.x > canvas.width - 14) { b.x = canvas.width - 14; b.vx = -Math.abs(b.vx) * 0.9; }
        if (b.y < 14) { b.y = 14; b.vy = Math.abs(b.vy) * 0.65; }
        if (b.y > canvas.height - 18) {
          b.y = canvas.height - 18;
          b.vy = -2.7;
          b.vx = (b.x < canvas.width / 2 ? 1 : -1) * 1.9;
          if (rally > 0) { rally = 0; sync(); }
        }
      }
      draw();
      raf = requestAnimationFrame(loop);
    }

    canvas.addEventListener("pointerdown", strike);
    btn?.addEventListener("click", strike);

    return {
      start() {
        if (live) return;
        live = true;
        draw();
        raf = requestAnimationFrame(loop);
      },
      stop() {
        live = false;
        if (raf) cancelAnimationFrame(raf);
      },
    };
  })();

  /* ------------------------------------------------------------------------
     5C. BEAT 10 — INLINE SENTENCE COMPOSER
     ------------------------------------------------------------------------ */
  const SLOTS = {
    format: ["coffee", "a badminton match", "a bike ride", "a quick call"],
    topic: ["AI & engineering", "a product teardown", "GDG Chennai & DevFest", "building something new"],
    when: ["this week", "this weekend", "soon in Chennai", "virtually anytime"],
  };
  const slotIdx = { format: 0, topic: 0, when: 0 };
  const wFormat = document.getElementById("w-format");
  const wTopic = document.getElementById("w-topic");
  const wWhen = document.getElementById("w-when");
  const mailBtn = document.getElementById("mail-btn");

  function syncMail() {
    const f = SLOTS.format[slotIdx.format];
    const t = SLOTS.topic[slotIdx.topic];
    const w = SLOTS.when[slotIdx.when];
    wFormat.textContent = f;
    wTopic.textContent = t;
    wWhen.textContent = w;
    mailBtn.href = `mailto:a.ramachandran.2002@gmail.com?subject=${encodeURIComponent(
      `${f} & ${t}`
    )}&body=${encodeURIComponent(
      `Hey Ram,\n\nLet's grab ${f} and talk about ${t}, ideally ${w}.\n\nBest,`
    )}`;
  }

  [
    [wFormat, "format"],
    [wTopic, "topic"],
    [wWhen, "when"],
  ].forEach(([el, key]) => {
    el?.addEventListener("click", () => {
      slotIdx[key] = (slotIdx[key] + 1) % SLOTS[key].length;
      Sound.chime();
      syncMail();
    });
  });
  syncMail();

  /* ------------------------------------------------------------------------
     6. KEYBOARD & SWIPE SUPPORT
     ------------------------------------------------------------------------ */
  document.addEventListener("keydown", (e) => {
    if (isSubpageOpen()) {
      if (e.key === "Escape") {
        Sound.tap();
        closeAllSubpages();
      }
      return;
    }
    if (!mentorDetail.hidden) {
      if (e.key === "Escape") closeMentor();
      return;
    }
    if (busy) return;

    if (e.key === "ArrowRight" || e.key === " " || e.key === "Enter") {
      if (e.target && e.target.tagName === "A") return;
      e.preventDefault();
      if (current === 0) triggerLightYear();
      else if (current === 5) triggerLampFlood();
      else if (current < beats.length - 1) {
        Sound.tap();
        showBeat(current + 1);
      }
      return;
    }

    if (e.key === "ArrowLeft") {
      e.preventDefault();
      if (current > 0) {
        Sound.tap();
        showBeat(current === 2 ? 0 : current - 1);
      }
    }
  });

  let sx = 0;
  let sy = 0;
  document.addEventListener(
    "touchstart",
    (e) => {
      sx = e.changedTouches[0].clientX;
      sy = e.changedTouches[0].clientY;
    },
    { passive: true }
  );
  document.addEventListener(
    "touchend",
    (e) => {
      if (!mentorDetail.hidden || isSubpageOpen() || busy) return;
      if (e.target && e.target.closest("canvas")) return;
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.35) {
        if (dx < 0) {
          if (current === 0) triggerLightYear();
          else if (current === 5) triggerLampFlood();
          else if (current < beats.length - 1) { Sound.tap(); showBeat(current + 1); }
        } else if (current > 0) {
          Sound.tap();
          showBeat(current === 2 ? 0 : current - 1);
        }
      }
    },
    { passive: true }
  );

  /* ------------------------------------------------------------------------
     7. BOOT AT BEAT 0 ("hi i am RAM")
     ------------------------------------------------------------------------ */
  showBeat(0);
})();
