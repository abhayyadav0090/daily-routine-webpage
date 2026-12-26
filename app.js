(() => {
  const STORAGE_KEY = "chronoos_state_v1";
  const THEME_KEY = "chronoos_theme_v1";

  const PRESETS = {
    semester: [
      { id: "s1", title: "Wake Up & Mobility Stretch", start: "06:00", end: "06:45", category: "Health", load: 1, note: "Sunlight exposure, breathwork, 500ml hydration." },
      { id: "s2", title: "Breakfast & Morning Prep", start: "07:00", end: "07:50", category: "Recovery", load: 1, note: "Hostel mess breakfast + plan daily deliverables." },
      { id: "s3", title: "Core Subject Study Block", start: "09:00", end: "12:00", category: "Deep Work", load: 5, note: "Zero distractions — phone away, deep concept study." },
      { id: "s4", title: "Lunch Break & Walk", start: "13:00", end: "13:50", category: "Recovery", load: 1, note: "Balanced lunch + 15-minute campus walk reset." },
      { id: "s5", title: "College Laboratory Session", start: "14:00", end: "16:30", category: "Academics", load: 4, note: "Practical lab implementation, viva prep, and documentation." },
      { id: "s6", title: "Evening Gym & Conditioning", start: "19:00", end: "20:00", category: "Health", load: 3, note: "Hypertrophy compound lifts + cardio finish." },
      { id: "s7", title: "Dinner with Hostel Friends", start: "20:10", end: "21:00", category: "Recovery", load: 1, note: "Screen-free dinner conversation and social unwind." },
      { id: "s8", title: "Technical Reading & Journal", start: "22:30", end: "23:30", category: "Deep Work", load: 3, note: "Engineering blogs, revision notes, and tomorrow log." },
      { id: "s9", title: "Lights Out & Deep Sleep", start: "23:45", end: "06:00", category: "Recovery", load: 1, note: "6+ hours restorative circadian recovery.", overnight: true },
    ],
    placement: [
      { id: "p1", title: "Morning Jog & Cold Shower", start: "06:00", end: "06:50", category: "Health", load: 2, note: "3 km run + alertness reset." },
      { id: "p2", title: "DSA: Trees, Graphs & DP Sprint", start: "08:00", end: "11:00", category: "Deep Work", load: 5, note: "3 timed LeetCode Medium/Hard problems + complexity audit." },
      { id: "p3", title: "Full-Stack Capstone Build", start: "11:30", end: "13:30", category: "Academics", load: 4, note: "Backend APIs, testing, and system architecture docs." },
      { id: "p4", title: "Lunch & Power Rest", start: "13:30", end: "14:45", category: "Recovery", load: 1, note: "Protein-rich meal + 20-min NSDR rest." },
      { id: "p5", title: "CS Core & System Design", start: "15:00", end: "17:30", category: "Deep Work", load: 5, note: "OS, DBMS indexing, CN, and scalable backend patterns." },
      { id: "p6", title: "Strength Training Session", start: "18:30", end: "19:30", category: "Health", load: 3, note: "Progressive overload workout." },
      { id: "p7", title: "Mock Interview & Review", start: "21:00", end: "22:30", category: "Deep Work", load: 4, note: "Peer mock + error log reflection." },
      { id: "p8", title: "Sleep Recovery Window", start: "23:30", end: "06:00", category: "Recovery", load: 1, note: "Memory consolidation sleep.", overnight: true },
    ],
    exam: [
      { id: "e1", title: "Morning Formula Flashcards", start: "05:30", end: "07:00", category: "Deep Work", load: 4, note: "High-recall morning review of derivations & theorems." },
      { id: "e2", title: "Breakfast & Walk", start: "07:00", end: "07:45", category: "Recovery", load: 1, note: "Light meal to prevent fatigue." },
      { id: "e3", title: "AKTU Past Paper Timed Mock", start: "08:00", end: "11:00", category: "Academics", load: 5, note: "Full 3-hour simulated exam paper solving." },
      { id: "e4", title: "Gap Grading & Weak Units", start: "11:30", end: "13:15", category: "Deep Work", load: 4, note: "Audit missed questions and rewrite crisp answers." },
      { id: "e5", title: "Lunch & Midday Nap", start: "13:15", end: "14:45", category: "Recovery", load: 1, note: "Strict 30-min power nap cutoff." },
      { id: "e6", title: "Unit 3–5 Rapid Synthesis", start: "15:00", end: "18:00", category: "Deep Work", load: 5, note: "Diagrams, block architectures, and numericals." },
      { id: "e7", title: "Stretch & Dinner Reset", start: "18:30", end: "20:00", category: "Health", load: 2, note: "Fresh air walk + light nutritious meal." },
      { id: "e8", title: "Night Summary & Sleep", start: "22:30", end: "05:30", category: "Recovery", load: 1, note: "Pre-exam cognitive rest.", overnight: true },
    ],
  };

  // Utilities
  const toMins = (hhmm) => {
    const [h, m] = String(hhmm || "00:00").split(":").map(Number);
    return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
  };

  const toHHMM = (mins) => {
    const wrapped = ((Math.round(mins) % 1440) + 1440) % 1440;
    const h = Math.floor(wrapped / 60);
    const m = wrapped % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  };

  const format12h = (hhmm) => {
    const mins = toMins(hhmm);
    const h24 = Math.floor(mins / 60) % 24;
    const m = mins % 60;
    const ampm = h24 >= 12 ? "PM" : "AM";
    const h12 = h24 % 12 || 12;
    return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
  };

  const durationMins = (block) => {
    const s = toMins(block.start);
    const e = toMins(block.end);
    return e > s ? e - s : 1440 - s + e;
  };

  const formatDuration = (mins) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (!h) return `${m}m`;
    if (!m) return `${h}h`;
    return `${h}h ${m}m`;
  };

  const todayKey = () => new Date().toISOString().slice(0, 10);

  // Interval projection in [0..1440] for overlap & gap algorithms (daytime slice; overnight split)
  const expandDayIntervals = (blocks) => {
    const out = [];
    blocks.forEach((b) => {
      const s = toMins(b.start);
      const e = toMins(b.end);
      if (e > s) {
        out.push({ id: b.id, start: s, end: e, block: b });
      } else if (e < s) {
        out.push({ id: b.id, start: s, end: 1440, block: b });
        if (e > 0) out.push({ id: b.id, start: 0, end: e, block: b });
      }
    });
    return out.sort((a, b) => a.start - b.start || a.end - b.end);
  };

  // O(n log n) sweep-line interval conflict detector
  const detectConflicts = (blocks) => {
    const intervals = expandDayIntervals(blocks);
    const conflictingIds = new Set();
    for (let i = 0; i < intervals.length; i++) {
      for (let j = i + 1; j < intervals.length; j++) {
        if (intervals[j].start < intervals[i].end) {
          conflictingIds.add(intervals[i].id);
          conflictingIds.add(intervals[j].id);
        } else {
          break;
        }
      }
    }
    return conflictingIds;
  };

  // Auto-resolve daytime overlapping intervals greedily
  const resolveOverlaps = (blocks) => {
    const sorted = [...blocks].sort((a, b) => toMins(a.start) - toMins(b.start));
    let cursor = 0;
    return sorted.map((b) => {
      if (toMins(b.end) <= toMins(b.start)) return b; // preserve overnight recovery block
      let s = toMins(b.start);
      const dur = durationMins(b);
      if (s < cursor) s = cursor;
      const e = Math.min(1435, s + dur);
      cursor = e;
      return { ...b, start: toHHMM(s), end: toHHMM(e) };
    });
  };

  const findFreeGaps = (blocks) => {
    const intervals = expandDayIntervals(blocks);
    const merged = [];
    for (const iv of intervals) {
      if (!merged.length || iv.start > merged[merged.length - 1].end) {
        merged.push({ start: iv.start, end: iv.end });
      } else {
        merged[merged.length - 1].end = Math.max(merged[merged.length - 1].end, iv.end);
      }
    }
    const gaps = [];
    let prevEnd = 360; // inspect waking hours 06:00 -> 24:00 first
    for (const iv of merged) {
      if (iv.end <= 360) continue;
      const segStart = Math.max(iv.start, 360);
      if (segStart - prevEnd >= 30) {
        gaps.push({ start: prevEnd, end: segStart, mins: segStart - prevEnd });
      }
      prevEnd = Math.max(prevEnd, iv.end);
    }
    if (1440 - prevEnd >= 30) {
      gaps.push({ start: prevEnd, end: 1440, mins: 1440 - prevEnd });
    }
    return gaps.slice(0, 4);
  };

  // State Management
  const loadState = () => {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (raw && Array.isArray(raw.blocks)) return raw;
    } catch {}
    const today = todayKey();
    return {
      preset: "semester",
      blocks: PRESETS.semester.map((b) => ({ ...b })),
      doneByDate: {
        // Seed realistic week history so streak visual renders meaningfully out of the box
        [shiftDateKey(today, -6)]: 7,
        [shiftDateKey(today, -5)]: 8,
        [shiftDateKey(today, -4)]: 8,
        [shiftDateKey(today, -3)]: 6,
        [shiftDateKey(today, -2)]: 9,
        [shiftDateKey(today, -1)]: 8,
      },
      doneIds: [],
    };
  };

  function shiftDateKey(base, offsetDays) {
    const d = new Date(`${base}T00:00:00`);
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().slice(0, 10);
  }

  let state = loadState();
  let activeFilter = "all";
  let searchQuery = "";

  const saveState = () => {
    try {
      const tKey = todayKey();
      state.doneByDate = state.doneByDate || {};
      state.doneByDate[tKey] = state.doneIds.length;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  };

  // DOM References
  const root = document.documentElement;
  const timelineList = document.getElementById("timeline-list");
  const emptyState = document.getElementById("empty-state");
  const presetSelect = document.getElementById("preset-select");
  const searchInput = document.getElementById("search-input");
  const filterBtns = document.querySelectorAll(".pill[data-filter]");
  const toastEl = document.getElementById("toast");

  const showToast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => { toastEl.hidden = true; }, 2200);
  };

  // Theme Toggle
  const themeToggle = document.getElementById("theme-toggle");
  const themeIcon = document.getElementById("theme-icon");
  const applyTheme = (theme) => {
    root.setAttribute("data-theme", theme);
    if (themeIcon) themeIcon.textContent = theme === "dark" ? "\u263E" : "\u2600";
    try { localStorage.setItem(THEME_KEY, theme); } catch {}
    drawLoadChart();
  };
  const savedTheme = (() => { try { return localStorage.getItem(THEME_KEY); } catch { return null; } })();
  applyTheme(savedTheme || "dark");
  themeToggle?.addEventListener("click", () => {
    applyTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });

  // Render Analytics, KPIs, Active Window, Timeline & Gaps
  const renderAll = () => {
    const sorted = [...state.blocks].sort((a, b) => toMins(a.start) - toMins(b.start));
    const conflicts = detectConflicts(sorted);

    // Filter
    const q = searchQuery.trim().toLowerCase();
    const visible = sorted.filter((b) => {
      const catOk = activeFilter === "all" || b.category === activeFilter;
      const qOk = !q || b.title.toLowerCase().includes(q) || (b.note || "").toLowerCase().includes(q) || b.category.toLowerCase().includes(q);
      return catOk && qOk;
    });

    const cntAll = document.getElementById("cnt-all");
    if (cntAll) cntAll.textContent = String(sorted.length);

    // Conflict Banner
    const conflictBanner = document.getElementById("conflict-banner");
    const conflictText = document.getElementById("conflict-text");
    if (conflictBanner && conflictText) {
      conflictBanner.hidden = conflicts.size === 0;
      conflictText.textContent = `${conflicts.size} blocks overlap on the timeline`;
    }

    // Current time awareness
    const now = new Date();
    const nowMins = now.getHours() * 60 + now.getMinutes();

    // Render cards
    timelineList.innerHTML = "";
    visible.forEach((b) => {
      const s = toMins(b.start);
      const e = toMins(b.end);
      const isLive = e > s ? (nowMins >= s && nowMins < e) : (nowMins >= s || nowMins < e);
      const isConflict = conflicts.has(b.id);
      const isDone = state.doneIds.includes(b.id);

      const card = document.createElement("article");
      card.className = `slot-card${isLive ? " is-live" : ""}${isConflict ? " is-conflict" : ""}${isDone ? " is-done" : ""}`;
      card.setAttribute("data-cat", b.category);

      const timeCol = document.createElement("div");
      timeCol.className = "slot-time";
      timeCol.innerHTML = `<span>${format12h(b.start)}</span><span class="slot-dur">${format12h(b.end)} &bull; ${formatDuration(durationMins(b))}</span>`;

      const mainCol = document.createElement("div");
      const titleRow = document.createElement("div");
      titleRow.className = "slot-title-row";
      const h3 = document.createElement("h3");
      h3.textContent = b.title;
      titleRow.appendChild(h3);

      const catBadge = document.createElement("span");
      catBadge.className = "cat-tag";
      catBadge.textContent = b.category;
      titleRow.appendChild(catBadge);

      if (isLive) {
        const liveTag = document.createElement("span");
        liveTag.className = "live-tag";
        liveTag.textContent = "LIVE WINDOW";
        titleRow.appendChild(liveTag);
      }
      if (isConflict) {
        const cTag = document.createElement("span");
        cTag.className = "conflict-tag";
        cTag.textContent = "OVERLAP";
        titleRow.appendChild(cTag);
      }

      const noteP = document.createElement("p");
      noteP.className = "slot-note";
      noteP.textContent = b.note || "No objective note set.";

      const metaRow = document.createElement("div");
      metaRow.className = "slot-meta";
      metaRow.textContent = `Load Index: ${"■".repeat(b.load)}${"□".repeat(Math.max(0, 5 - b.load))} (${b.load}/5)`;

      mainCol.append(titleRow, noteP, metaRow);

      const actionsCol = document.createElement("div");
      actionsCol.className = "slot-actions";

      const checkBtn = document.createElement("button");
      checkBtn.type = "button";
      checkBtn.className = `check-btn${isDone ? " checked" : ""}`;
      checkBtn.title = isDone ? "Mark pending" : "Mark completed";
      checkBtn.textContent = isDone ? "\u2713" : "";
      checkBtn.addEventListener("click", () => toggleDone(b.id));

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn btn-xs btn-ghost";
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", () => openModal(b));

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn btn-xs btn-ghost";
      delBtn.textContent = "\u00d7";
      delBtn.title = "Delete block";
      delBtn.addEventListener("click", () => deleteBlock(b.id));

      actionsCol.append(checkBtn, editBtn, delBtn);
      card.append(timeCol, mainCol, actionsCol);
      timelineList.appendChild(card);
    });

    if (emptyState) emptyState.hidden = visible.length > 0;

    updateTelemetry(sorted, nowMins);
    drawLoadChart();
    renderAllocationAndGaps(sorted);
    renderWeekStrip();
  };

  const updateTelemetry = (sorted, nowMins) => {
    const deepMins = sorted.filter((b) => b.category === "Deep Work" || b.category === "Academics").reduce((acc, b) => acc + durationMins(b), 0);
    const healthRecovMins = sorted.filter((b) => b.category === "Health" || b.category === "Recovery").reduce((acc, b) => acc + durationMins(b), 0);
    const totalScheduled = sorted.reduce((acc, b) => acc + durationMins(b), 0);

    document.getElementById("kpi-focus").textContent = `${(deepMins / 60).toFixed(1)}h`;
    document.getElementById("kpi-focus-pct").textContent = `${Math.round((deepMins / Math.max(1, 960)) * 100)}%`;

    const doneCount = state.doneIds.filter((id) => sorted.some((b) => b.id === id)).length;
    document.getElementById("kpi-done").textContent = `${doneCount} / ${sorted.length}`;
    document.getElementById("kpi-done-pct").textContent = `${sorted.length ? Math.round((doneCount / sorted.length) * 100) : 0}%`;

    // Balance score: penalize over-strain or insufficient recovery
    const avgLoad = sorted.length ? sorted.reduce((a, b) => a + b.load * durationMins(b), 0) / Math.max(1, totalScheduled) : 2.5;
    const recoveryRatio = healthRecovMins / Math.max(1, totalScheduled);
    const conflictPenalty = detectConflicts(sorted).size * 6;
    const idealRecoveryScore = 100 - Math.abs(recoveryRatio - 0.48) * 95 - Math.max(0, (avgLoad - 3.6) * 18) - conflictPenalty;
    const balance = Math.max(20, Math.min(99, Math.round(idealRecoveryScore)));
    document.getElementById("kpi-balance").innerHTML = `${balance}<span class="kpi-unit">/100</span>`;
    document.getElementById("kpi-balance-note").textContent = balance >= 80 ? "Optimal circadian distribution" : balance >= 60 ? "Moderate strain — protect rest" : "High cognitive strain or overlaps";

    // Active Window + Next Up
    let liveBlock = null;
    let nextBlock = sorted[0] || null;
    for (let i = 0; i < sorted.length; i++) {
      const b = sorted[i];
      const s = toMins(b.start);
      const e = toMins(b.end);
      const inside = e > s ? (nowMins >= s && nowMins < e) : (nowMins >= s || nowMins < e);
      if (inside) {
        liveBlock = b;
        nextBlock = sorted[(i + 1) % sorted.length];
        break;
      }
      if (s > nowMins && (!nextBlock || toMins(nextBlock.start) <= nowMins || s < toMins(nextBlock.start))) {
        nextBlock = b;
      }
    }

    const titleEl = document.getElementById("active-title");
    const metaEl = document.getElementById("active-meta");
    const nextPill = document.getElementById("next-up-pill");
    const ringEl = document.getElementById("active-ring");
    const pctEl = document.getElementById("active-pct");

    if (nextPill) nextPill.textContent = nextBlock ? `Next: ${nextBlock.title} (${format12h(nextBlock.start)})` : "Next: None";

    if (liveBlock) {
      const s = toMins(liveBlock.start);
      const dur = durationMins(liveBlock);
      const elapsed = nowMins >= s ? nowMins - s : 1440 - s + nowMins;
      const pct = Math.max(0, Math.min(100, Math.round((elapsed / Math.max(1, dur)) * 100)));
      const rem = Math.max(0, dur - elapsed);
      titleEl.textContent = liveBlock.title;
      metaEl.textContent = `${liveBlock.category} \u2022 ${formatDuration(rem)} remaining (${format12h(liveBlock.start)} \u2013 ${format12h(liveBlock.end)})`;
      if (ringEl) ringEl.style.strokeDashoffset = String(220 - (220 * pct) / 100);
      if (pctEl) pctEl.textContent = `${pct}%`;
      const pomoLabel = document.getElementById("pomo-label");
      if (pomoLabel) pomoLabel.textContent = `Active: ${liveBlock.title}`;
    } else {
      titleEl.textContent = "Unscheduled Transition Gap";
      metaEl.textContent = nextBlock ? `Free window until ${nextBlock.title} at ${format12h(nextBlock.start)}` : "Add routine blocks to track active execution windows.";
      if (ringEl) ringEl.style.strokeDashoffset = "220";
      if (pctEl) pctEl.textContent = "--";
    }
  };

  // Draw 24h Cognitive Load vs Recovery Curve on Canvas
  function drawLoadChart() {
    const canvas = document.getElementById("load-chart");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const styles = getComputedStyle(document.documentElement);
    const lineColor = styles.getPropertyValue("--line").trim() || "rgba(148,163,184,0.2)";
    const accentColor = styles.getPropertyValue("--accent").trim() || "#38bdf8";
    const healthColor = styles.getPropertyValue("--cat-health").trim() || "#34d399";
    const mutedColor = styles.getPropertyValue("--muted").trim() || "#94a3b8";

    const hourlyLoad = Array(24).fill(0.4);
    const hourlyRecov = Array(24).fill(0.6);

    for (let hr = 0; hr < 24; hr++) {
      const mid = hr * 60 + 30;
      for (const b of state.blocks) {
        const s = toMins(b.start);
        const e = toMins(b.end);
        const inside = e > s ? (mid >= s && mid < e) : (mid >= s || mid < e);
        if (inside) {
          if (b.category === "Recovery" || b.category === "Health") {
            hourlyRecov[hr] = Math.min(5, 3.2 + (5 - b.load) * 0.4);
            hourlyLoad[hr] = Math.max(0.5, b.load * 0.7);
          } else {
            hourlyLoad[hr] = b.load;
            hourlyRecov[hr] = Math.max(0.4, 2.2 - b.load * 0.35);
          }
        }
      }
    }

    const padX = 24;
    const padY = 18;
    const plotW = w - padX * 2;
    const plotH = h - padY * 2 - 14;

    // Gridlines
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 1;
    for (let step = 0; step <= 3; step++) {
      const y = padY + (plotH * step) / 3;
      ctx.beginPath();
      ctx.moveTo(padX, y);
      ctx.lineTo(w - padX, y);
      ctx.stroke();
    }

    const plotSeries = (arr, color, fillAlpha) => {
      ctx.beginPath();
      arr.forEach((v, idx) => {
        const x = padX + (idx / 23) * plotW;
        const y = padY + plotH - (v / 5) * plotH;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      ctx.lineTo(padX + plotW, padY + plotH);
      ctx.lineTo(padX, padY + plotH);
      ctx.closePath();
      ctx.fillStyle = fillAlpha;
      ctx.fill();
    };

    plotSeries(hourlyRecov, healthColor, "rgba(52, 211, 153, 0.12)");
    plotSeries(hourlyLoad, accentColor, "rgba(56, 189, 248, 0.16)");

    // Current time marker
    const now = new Date();
    const curX = padX + ((now.getHours() * 60 + now.getMinutes()) / 1440) * plotW;
    ctx.strokeStyle = "#f59e0b";
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(curX, padY);
    ctx.lineTo(curX, padY + plotH);
    ctx.stroke();
    ctx.setLineDash([]);

    // Axis labels
    ctx.fillStyle = mutedColor;
    ctx.font = "10px JetBrains Mono, monospace";
    [0, 6, 12, 18, 23].forEach((hr) => {
      const x = padX + (hr / 23) * plotW - 10;
      ctx.fillText(`${String(hr).padStart(2, "0")}h`, x, h - 4);
    });
  }

  function renderAllocationAndGaps(sorted) {
    const cats = [
      { key: "Deep Work", color: "var(--cat-deep)" },
      { key: "Academics", color: "var(--cat-acad)" },
      { key: "Health", color: "var(--cat-health)" },
      { key: "Recovery", color: "var(--cat-recov)" },
    ];
    const barsEl = document.getElementById("allocation-bars");
    const utilPill = document.getElementById("utilization-pill");
    const gapsEl = document.getElementById("free-gaps");

    let totalMins = 0;
    const catTotals = {};
    cats.forEach((c) => { catTotals[c.key] = 0; });
    sorted.forEach((b) => {
      const d = durationMins(b);
      totalMins += d;
      catTotals[b.category] = (catTotals[b.category] || 0) + d;
    });

    if (utilPill) utilPill.textContent = `${Math.min(100, Math.round((totalMins / 1440) * 100))}% / 24h`;
    if (barsEl) {
      barsEl.innerHTML = cats
        .map((c) => {
          const hrs = (catTotals[c.key] / 60).toFixed(1);
          const pct = Math.min(100, Math.round((catTotals[c.key] / Math.max(1, totalMins)) * 100));
          return `<div class="alloc-row"><span>${c.key}</span><div class="alloc-track"><div class="alloc-fill" style="width:${pct}%;background:${c.color}"></div></div><span class="mono">${hrs}h</span></div>`;
        })
        .join("");
    }

    if (gapsEl) {
      const gaps = findFreeGaps(sorted);
      gapsEl.innerHTML = "";
      if (!gaps.length) {
        gapsEl.innerHTML = `<div class="muted">Schedule covers all daytime slots cleanly.</div>`;
      } else {
        gaps.forEach((g) => {
          const row = document.createElement("div");
          row.className = "gap-item";
          const label = document.createElement("span");
          label.innerHTML = `<strong class="mono">${format12h(toHHMM(g.start))}</strong> \u2013 <strong class="mono">${format12h(toHHMM(g.end))}</strong> (${formatDuration(g.mins)})`;
          const addBtn = document.createElement("button");
          addBtn.type = "button";
          addBtn.className = "btn btn-xs btn-ghost";
          addBtn.textContent = "+ Fill";
          addBtn.addEventListener("click", () => openModal({ start: toHHMM(g.start), end: toHHMM(Math.min(g.end, g.start + 60)), category: "Deep Work", load: 3, title: "", note: "" }));
          row.append(label, addBtn);
          gapsEl.appendChild(row);
        });
      }
    }
  }

  function renderWeekStrip() {
    const stripEl = document.getElementById("week-strip");
    const streakPill = document.getElementById("streak-pill");
    if (!stripEl) return;
    const today = todayKey();
    const total = Math.max(1, state.blocks.length);
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    let html = "";
    let streak = 0;

    for (let offset = -6; offset <= 0; offset++) {
      const k = shiftDateKey(today, offset);
      const d = new Date(`${k}T00:00:00`);
      const done = offset === 0 ? state.doneIds.length : (state.doneByDate?.[k] ?? 0);
      const pct = Math.min(100, Math.round((done / total) * 100));
      if (pct >= 50 || offset === 0) streak += pct > 0 ? 1 : 0;
      else streak = 0;
      html += `<div class="day-cell${offset === 0 ? " today" : ""}"><span>${days[d.getDay()]}</span><span class="pct">${pct}%</span></div>`;
    }
    stripEl.innerHTML = html;
    if (streakPill) streakPill.textContent = `${streak}d active`;
  }

  // CRUD Actions
  const toggleDone = (id) => {
    if (state.doneIds.includes(id)) state.doneIds = state.doneIds.filter((x) => x !== id);
    else state.doneIds = [...state.doneIds, id];
    saveState();
    renderAll();
  };

  const deleteBlock = (id) => {
    state.blocks = state.blocks.filter((b) => b.id !== id);
    state.doneIds = state.doneIds.filter((x) => x !== id);
    saveState();
    renderAll();
    showToast("Removed time block");
  };

  // Modal Controls
  const modal = document.getElementById("block-modal");
  const modalTitle = document.getElementById("modal-title");
  const blockForm = document.getElementById("block-form");
  const warnBox = document.getElementById("modal-conflict-warn");
  const fId = document.getElementById("field-id");
  const fTitle = document.getElementById("field-title");
  const fStart = document.getElementById("field-start");
  const fEnd = document.getElementById("field-end");
  const fCat = document.getElementById("field-cat");
  const fLoad = document.getElementById("field-load");
  const fNote = document.getElementById("field-note");

  const checkModalConflict = () => {
    if (!warnBox || !fStart.value || !fEnd.value) return;
    const candidate = { id: fId.value || "__new__", start: fStart.value, end: fEnd.value };
    const others = state.blocks.filter((b) => b.id !== candidate.id);
    const conflicts = detectConflicts([...others, candidate]);
    if (conflicts.has(candidate.id)) {
      warnBox.hidden = false;
      warnBox.textContent = "Notice: This time window overlaps another existing routine block.";
    } else {
      warnBox.hidden = true;
    }
  };

  const openModal = (block = null) => {
    if (block && block.id) {
      modalTitle.textContent = "Edit Routine Block";
      fId.value = block.id;
      fTitle.value = block.title;
      fStart.value = block.start;
      fEnd.value = block.end;
      fCat.value = block.category;
      fLoad.value = String(block.load || 3);
      fNote.value = block.note || "";
    } else {
      modalTitle.textContent = "Add Routine Block";
      fId.value = "";
      fTitle.value = block?.title || "";
      fStart.value = block?.start || "16:30";
      fEnd.value = block?.end || "17:30";
      fCat.value = block?.category || "Deep Work";
      fLoad.value = String(block?.load || 3);
      fNote.value = block?.note || "";
    }
    checkModalConflict();
    modal.hidden = false;
    fTitle.focus();
  };

  const closeModal = () => { modal.hidden = true; };

  [fStart, fEnd].forEach((el) => el?.addEventListener("input", checkModalConflict));
  document.getElementById("open-add-modal")?.addEventListener("click", () => openModal());
  document.getElementById("close-modal")?.addEventListener("click", closeModal);
  document.getElementById("cancel-modal")?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });

  blockForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const id = fId.value || `blk_${Date.now()}`;
    const updated = {
      id,
      title: fTitle.value.trim(),
      start: fStart.value,
      end: fEnd.value,
      category: fCat.value,
      load: Math.max(1, Math.min(5, Number(fLoad.value) || 3)),
      note: fNote.value.trim(),
    };
    const idx = state.blocks.findIndex((b) => b.id === id);
    if (idx >= 0) state.blocks[idx] = updated;
    else state.blocks.push(updated);
    saveState();
    closeModal();
    renderAll();
    showToast(idx >= 0 ? "Updated routine block" : "Added new block");
  });

  // Filters, Preset, Conflict Auto-Resolve, Export/Import
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.getAttribute("data-filter") || "all";
      renderAll();
    });
  });

  searchInput?.addEventListener("input", () => {
    searchQuery = searchInput.value;
    renderAll();
  });

  document.getElementById("clear-filters-btn")?.addEventListener("click", () => {
    activeFilter = "all";
    searchQuery = "";
    if (searchInput) searchInput.value = "";
    filterBtns.forEach((b) => b.classList.toggle("active", b.getAttribute("data-filter") === "all"));
    renderAll();
  });

  document.getElementById("reset-done-btn")?.addEventListener("click", () => {
    state.doneIds = [];
    saveState();
    renderAll();
    showToast("Cleared today's checkmarks");
  });

  presetSelect.value = state.preset || "semester";
  presetSelect?.addEventListener("change", () => {
    const key = presetSelect.value;
    if (!PRESETS[key]) return;
    state.preset = key;
    state.blocks = PRESETS[key].map((b) => ({ ...b }));
    state.doneIds = [];
    saveState();
    renderAll();
    showToast(`Loaded ${presetSelect.options[presetSelect.selectedIndex].text}`);
  });

  document.getElementById("auto-resolve-btn")?.addEventListener("click", () => {
    state.blocks = resolveOverlaps(state.blocks);
    saveState();
    renderAll();
    showToast("Shifted overlapping intervals cleanly");
  });

  document.getElementById("export-btn")?.addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `chronoos-routine-${todayKey()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    showToast("Exported routine JSON");
  });

  document.getElementById("import-input")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed || !Array.isArray(parsed.blocks)) throw new Error("Invalid format");
      state = { ...state, ...parsed };
      saveState();
      renderAll();
      showToast("Imported schedule JSON");
    } catch {
      showToast("Invalid schedule JSON file");
    } finally {
      e.target.value = "";
    }
  });

  document.getElementById("print-btn")?.addEventListener("click", () => window.print());

  // Pomodoro Timer with Web Audio Chime
  let pomoBaseSecs = 25 * 60;
  let pomoSecs = pomoBaseSecs;
  let pomoTimer = null;
  const pomoReadout = document.getElementById("pomo-readout");
  const pomoStartBtn = document.getElementById("pomo-start");

  const renderPomo = () => {
    const m = Math.floor(pomoSecs / 60);
    const s = pomoSecs % 60;
    if (pomoReadout) pomoReadout.textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const playChime = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.08, ctx.currentTime + i * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.12 + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.12);
        osc.stop(ctx.currentTime + i * 0.12 + 0.46);
      });
    } catch {}
  };

  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".mode-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      clearInterval(pomoTimer);
      pomoTimer = null;
      pomoStartBtn.textContent = "Start Focus";
      pomoBaseSecs = Number(btn.getAttribute("data-mins") || 25) * 60;
      pomoSecs = pomoBaseSecs;
      renderPomo();
    });
  });

  pomoStartBtn?.addEventListener("click", () => {
    if (pomoTimer) {
      clearInterval(pomoTimer);
      pomoTimer = null;
      pomoStartBtn.textContent = "Resume Focus";
      return;
    }
    pomoStartBtn.textContent = "Pause";
    pomoTimer = setInterval(() => {
      pomoSecs -= 1;
      if (pomoSecs <= 0) {
        clearInterval(pomoTimer);
        pomoTimer = null;
        pomoSecs = pomoBaseSecs;
        pomoStartBtn.textContent = "Start Focus";
        playChime();
        showToast("Focus sprint complete!");
      }
      renderPomo();
    }, 1000);
  });

  document.getElementById("pomo-reset")?.addEventListener("click", () => {
    clearInterval(pomoTimer);
    pomoTimer = null;
    pomoSecs = pomoBaseSecs;
    pomoStartBtn.textContent = "Start Focus";
    renderPomo();
  });

  // Live Clock Tick
  const clockTime = document.getElementById("clock-time");
  const clockDate = document.getElementById("clock-date");
  const updateClock = () => {
    const now = new Date();
    if (clockTime) clockTime.textContent = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    if (clockDate) clockDate.textContent = now.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });
  };
  updateClock();
  setInterval(() => {
    updateClock();
    if (new Date().getSeconds() === 0) renderAll();
  }, 1000);

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);
    if (e.key === "/" && !typing) {
      e.preventDefault();
      searchInput?.focus();
    } else if ((e.key === "t" || e.key === "T") && !typing) {
      themeToggle?.click();
    } else if (e.key === "Escape") {
      if (!modal.hidden) closeModal();
      else if (typing) document.activeElement?.blur();
    }
  });

  renderAll();
})();
