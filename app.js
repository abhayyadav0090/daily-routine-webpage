(() => {
  const STORE_KEY = "daily_routine_planner_v3";
  const THEME_KEY = "daily_routine_theme_v3";

  const TEMPLATES = {
    weekday: [
      { id: "w1", title: "Wake Up, Hydrate & Mobility", start: "06:00", end: "06:45", category: "Health", note: "Sunlight, 5-min stretch, and water." },
      { id: "w2", title: "Breakfast & Morning Prep", start: "07:00", end: "07:50", category: "Meals", note: "Mess breakfast and pack bag for classes." },
      { id: "w3", title: "Morning DSA / Self-Study", start: "08:00", end: "09:15", category: "Study", note: "2 practice problems before lectures." },
      { id: "w4", title: "College Classes & Labs", start: "09:30", end: "13:00", category: "College", note: "Stay attentive and note key doubts." },
      { id: "w5", title: "Lunch Break & Walk", start: "13:00", end: "14:00", category: "Meals", note: "Step away from screens after lunch." },
      { id: "w6", title: "Afternoon Lab / Assignment Work", start: "14:15", end: "16:30", category: "College", note: "Finish lab files or web project tasks." },
      { id: "w7", title: "Gym / Workout Session", start: "18:00", end: "19:15", category: "Health", note: "Strength training + stretching." },
      { id: "w8", title: "Dinner & Unwind", start: "20:00", end: "21:00", category: "Meals", note: "Eat with friends, no work talk." },
      { id: "w9", title: "Project Build / Revision", start: "21:15", end: "22:45", category: "Study", note: "Review notes and push clean commits." },
      { id: "w10", title: "Wind Down & Sleep", start: "23:15", end: "06:00", category: "Rest", note: "Phone aside for proper recovery." },
    ],
    dsa: [
      { id: "d1", title: "Morning Jog & Stretch", start: "06:15", end: "07:00", category: "Health", note: "Fresh air and light warmup." },
      { id: "d2", title: "Breakfast", start: "07:15", end: "08:00", category: "Meals", note: "High-protein morning meal." },
      { id: "d3", title: "DSA Problem Solving Block", start: "08:30", end: "11:30", category: "Study", note: "3 timed questions with dry runs." },
      { id: "d4", title: "Full-Stack / MERN Coding", start: "11:45", end: "13:30", category: "Study", note: "Build and test a real feature." },
      { id: "d5", title: "Lunch & Short Rest", start: "13:30", end: "15:00", category: "Rest", note: "Recharge cleanly before afternoon." },
      { id: "d6", title: "CS Core (DBMS / OS / CN)", start: "15:15", end: "17:30", category: "College", note: "Notes and topic revision." },
      { id: "d7", title: "Gym & Cardio", start: "18:15", end: "19:30", category: "Health", note: "Progressive overload sets." },
      { id: "d8", title: "Dinner & Chill", start: "20:00", end: "21:15", category: "Meals", note: "Evening break." },
      { id: "d9", title: "Review Errors & Plan Tomorrow", start: "21:30", end: "22:30", category: "Study", note: "Log solved concepts cleanly." },
    ],
    exam: [
      { id: "e1", title: "Morning Formula & Definitions", start: "06:00", end: "07:30", category: "Study", note: "Quiet morning recall." },
      { id: "e2", title: "Breakfast & Fresh Air", start: "07:30", end: "08:15", category: "Meals", note: "Light meal, stay hydrated." },
      { id: "e3", title: "AKTU Past Paper Timed Practice", start: "08:30", end: "11:30", category: "College", note: "Simulate 3-hour exam conditions." },
      { id: "e4", title: "Fix Weak Topics from Mock", start: "12:00", end: "13:30", category: "Study", note: "Revisit missed questions." },
      { id: "e5", title: "Lunch & Power Nap", start: "13:30", end: "15:00", category: "Rest", note: "30-min rest reset." },
      { id: "e6", title: "Unit Revision & Diagrams", start: "15:15", end: "18:15", category: "Study", note: "Clean bullet notes for last-day look." },
      { id: "e7", title: "Evening Walk & Dinner", start: "18:30", end: "20:30", category: "Health", note: "Clear head outdoors + dinner." },
      { id: "e8", title: "Light Flashcard Recap", start: "21:00", end: "22:15", category: "Study", note: "Early sleep for exam focus." },
    ],
  };

  const CAT_COLOR = {
    Study: "var(--cat-study)",
    College: "var(--cat-college)",
    Health: "var(--cat-health)",
    Meals: "var(--cat-meals)",
    Rest: "var(--cat-rest)",
  };

  const localDateStr = (d = new Date()) => {
    const off = d.getTimezoneOffset();
    return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10);
  };

  const shiftDateStr = (dateStr, delta) => {
    const d = new Date(`${dateStr}T12:00:00`);
    d.setDate(d.getDate() + delta);
    return localDateStr(d);
  };

  const toMins = (hhmm) => {
    const [h, m] = String(hhmm || "00:00").split(":").map(Number);
    return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
  };

  const toHHMM = (mins) => {
    const m = ((Math.round(mins) % 1440) + 1440) % 1440;
    return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  };

  const fmt12 = (hhmm) => {
    const m = toMins(hhmm);
    const h24 = Math.floor(m / 60) % 24;
    const min = m % 60;
    return `${h24 % 12 || 12}:${String(min).padStart(2, "0")} ${h24 >= 12 ? "PM" : "AM"}`;
  };

  const durMins = (b) => {
    const s = toMins(b.start);
    const e = toMins(b.end);
    return e > s ? e - s : 1440 - s + e;
  };

  const fmtDur = (mins) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (!h) return `${m}m`;
    if (!m) return `${h}h`;
    return `${h}h ${m}m`;
  };

  const cloneBlocks = (arr) => arr.map((x) => ({ ...x }));

  const loadState = () => {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
      if (raw && Array.isArray(raw.blocks)) {
        return {
          blocks: raw.blocks,
          doneByDate: raw.doneByDate || {},
          notesByDate: raw.notesByDate || {},
          sprintsByDate: raw.sprintsByDate || {},
        };
      }
    } catch {}
    return {
      blocks: cloneBlocks(TEMPLATES.weekday),
      doneByDate: {},
      notesByDate: {},
      sprintsByDate: {},
    };
  };

  let state = loadState();
  let selectedDate = localDateStr();
  let activeFilter = "all";
  let searchQuery = "";

  const saveState = () => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch {}
  };

  const showToast = (msg) => {
    const t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(showToast._id);
    showToast._id = setTimeout(() => { t.hidden = true; }, 2200);
  };

  const sortedBlocks = () => [...state.blocks].sort((a, b) => toMins(a.start) - toMins(b.start));

  const expandDayIntervals = (blocks) => {
    const out = [];
    blocks.forEach((b) => {
      const s = toMins(b.start);
      const e = toMins(b.end);
      if (e > s) out.push({ id: b.id, start: s, end: e });
      else if (e < s) {
        out.push({ id: b.id, start: s, end: 1440 });
        if (e > 0) out.push({ id: b.id, start: 0, end: e });
      }
    });
    return out.sort((a, b) => a.start - b.start || a.end - b.end);
  };

  const detectConflicts = (blocks) => {
    const ivs = expandDayIntervals(blocks);
    const bad = new Set();
    for (let i = 0; i < ivs.length; i++) {
      for (let j = i + 1; j < ivs.length; j++) {
        if (ivs[j].start < ivs[i].end) {
          bad.add(ivs[i].id);
          bad.add(ivs[j].id);
        } else break;
      }
    }
    return bad;
  };

  const findOpenGaps = (blocks) => {
    const ivs = expandDayIntervals(blocks);
    const gaps = [];
    let cursor = 360; // 06:00
    const endDay = 1380; // 23:00
    ivs.forEach((iv) => {
      const s = Math.max(iv.start, cursor);
      const e = Math.min(iv.end, endDay);
      if (s > cursor && s - cursor >= 30) gaps.push({ start: cursor, end: s });
      if (e > cursor) cursor = e;
    });
    if (endDay - cursor >= 30) gaps.push({ start: cursor, end: endDay });
    return gaps;
  };

  const isBlockDone = (id, dateStr = selectedDate) => !!(state.doneByDate[dateStr]?.[id]);
  const toggleBlockDone = (id) => {
    state.doneByDate[selectedDate] = state.doneByDate[selectedDate] || {};
    state.doneByDate[selectedDate][id] = !state.doneByDate[selectedDate][id];
    saveState();
    render();
  };

  const getActiveBlock = () => {
    const now = new Date();
    const m = now.getHours() * 60 + now.getMinutes();
    for (const b of sortedBlocks()) {
      const s = toMins(b.start);
      const e = toMins(b.end);
      if (e > s && m >= s && m < e) {
        return { block: b, pct: Math.round(((m - s) / (e - s)) * 100), rem: e - m };
      }
      if (e < s && (m >= s || m < e)) {
        const elapsed = m >= s ? m - s : 1440 - s + m;
        const tot = 1440 - s + e;
        return { block: b, pct: Math.round((elapsed / tot) * 100), rem: tot - elapsed };
      }
    }
    return null;
  };

  const esc = (s) =>
    String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));

  // Theme
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const themeIcon = document.getElementById("theme-icon");
  const applyTheme = (t) => {
    root.setAttribute("data-theme", t);
    if (themeIcon) themeIcon.textContent = t === "dark" ? "\u2600" : "\u263E";
    try { localStorage.setItem(THEME_KEY, t); } catch {}
  };
  applyTheme((() => { try { return localStorage.getItem(THEME_KEY); } catch { return null; } })() || "light");
  themeBtn?.addEventListener("click", () => {
    applyTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });

  // Render Functions
  function renderNowStrip() {
    const blocks = sortedBlocks();
    const active = getActiveBlock();
    const today = localDateStr();
    const clockEl = document.getElementById("clock-now");
    if (clockEl) {
      clockEl.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", weekday: "short", month: "short", day: "numeric" });
    }

    const badge = document.getElementById("now-badge");
    const win = document.getElementById("now-window");
    const title = document.getElementById("now-title");
    const note = document.getElementById("now-note");
    const bar = document.getElementById("now-progress");

    if (selectedDate !== today) {
      badge.textContent = selectedDate < today ? "Past Day Log" : "Upcoming Plan";
      win.textContent = selectedDate;
      title.textContent = `Viewing schedule for ${selectedDate}`;
      note.textContent = "Checkmarks and notes here are saved separately for this date.";
      bar.style.width = "0%";
    } else if (active) {
      badge.textContent = "Current Block";
      win.textContent = `${fmt12(active.block.start)} – ${fmt12(active.block.end)}`;
      title.textContent = active.block.title;
      note.textContent = `${active.rem} min left · ${active.block.note || active.block.category}`;
      bar.style.width = `${active.pct}%`;
    } else {
      const m = new Date().getHours() * 60 + new Date().getMinutes();
      const next = blocks.find((b) => toMins(b.start) > m);
      badge.textContent = "Open Time";
      win.textContent = next ? `Next at ${fmt12(next.start)}` : "End of Day";
      title.textContent = next ? `Free until ${next.title}` : "All scheduled blocks finished";
      note.textContent = "Use any open slot above to quick-add a block.";
      bar.style.width = "0%";
    }

    const doneCnt = blocks.filter((b) => isBlockDone(b.id)).length;
    const pct = blocks.length ? Math.round((doneCnt / blocks.length) * 100) : 0;
    const totalHrs = blocks.reduce((acc, b) => acc + durMins(b), 0) / 60;
    const focusHrs = blocks.filter((b) => b.category === "Study" || b.category === "College").reduce((acc, b) => acc + durMins(b), 0) / 60;

    document.getElementById("stat-done").textContent = `${doneCnt} / ${blocks.length}`;
    document.getElementById("stat-done-pct").textContent = `${pct}% completed`;
    document.getElementById("stat-hours").textContent = `${totalHrs.toFixed(1)}h`;
    document.getElementById("stat-focus-hours").textContent = `${focusHrs.toFixed(1)}h study & college`;
    document.getElementById("stat-sprints").textContent = String(state.sprintsByDate[selectedDate] || 0);
  }

  function renderTimeline() {
    const blocks = sortedBlocks();
    const conflicts = detectConflicts(blocks);
    const active = selectedDate === localDateStr() ? getActiveBlock() : null;
    const banner = document.getElementById("overlap-alert");
    if (conflicts.size > 0) {
      document.getElementById("overlap-msg").textContent = `${conflicts.size} blocks have overlapping hours.`;
      banner.hidden = false;
    } else {
      banner.hidden = true;
    }

    document.getElementById("cnt-all").textContent = String(blocks.length);

    const visible = blocks.filter((b) => {
      if (activeFilter !== "all" && b.category !== activeFilter) return false;
      if (searchQuery) {
        const hay = `${b.title} ${b.note || ""} ${b.category}`.toLowerCase();
        if (!hay.includes(searchQuery)) return false;
      }
      return true;
    });

    const listEl = document.getElementById("timeline");
    const emptyEl = document.getElementById("empty-box");
    listEl.innerHTML = "";

    if (!visible.length) {
      emptyEl.hidden = false;
      return;
    }
    emptyEl.hidden = true;

    visible.forEach((b) => {
      const done = isBlockDone(b.id);
      const isNow = active && active.block.id === b.id;
      const hasConflict = conflicts.has(b.id);
      const row = document.createElement("div");
      row.className = `slot-row${done ? " is-done" : ""}${isNow ? " is-now" : ""}${hasConflict ? " is-conflict" : ""}`;
      row.innerHTML = `
        <div class="slot-time-col">
          <span class="slot-clock">${fmt12(b.start)}</span>
          <span class="slot-dur">${fmtDur(durMins(b))}</span>
        </div>
        <div class="slot-card">
          <div class="slot-left">
            <button type="button" class="check-btn${done ? " checked" : ""}" data-act="toggle" data-id="${esc(b.id)}" aria-label="${done ? "Uncheck" : "Complete"} ${esc(b.title)}">
              ${done ? "&#10003;" : ""}
            </button>
            <div>
              <div class="slot-title-row">
                <span class="slot-title">${esc(b.title)}</span>
                <span class="cat-pill cat-${esc(b.category)}">${esc(b.category)}</span>
                ${isNow ? '<span class="now-pill">NOW</span>' : ""}
              </div>
              ${b.note ? `<p class="slot-note">${esc(b.note)}</p>` : ""}
            </div>
          </div>
          <div class="slot-actions">
            <button type="button" class="icon-btn" data-act="edit" data-id="${esc(b.id)}" title="Edit">&#9998;</button>
            <button type="button" class="icon-btn" data-act="delete" data-id="${esc(b.id)}" title="Remove">&times;</button>
          </div>
        </div>
      `;
      listEl.appendChild(row);
    });
  }

  function renderAside() {
    // Focus task dropdown
    const sel = document.getElementById("focus-task-select");
    const blocks = sortedBlocks();
    const prevVal = sel.value;
    sel.innerHTML = blocks.map((b) => `<option value="${esc(b.id)}">${fmt12(b.start)} · ${esc(b.title)}</option>`).join("");
    if (prevVal && blocks.some((b) => b.id === prevVal)) sel.value = prevVal;

    // Day note
    const noteEl = document.getElementById("day-note");
    const noteLbl = document.getElementById("note-date-label");
    noteLbl.textContent = selectedDate === localDateStr() ? "Today" : selectedDate;
    if (document.activeElement !== noteEl) {
      noteEl.value = state.notesByDate[selectedDate] || "";
    }

    // Open gaps
    const gaps = findOpenGaps(blocks);
    const gapsEl = document.getElementById("gaps-list");
    gapsEl.innerHTML = gaps.length
      ? gaps.map((g) => `<button type="button" class="gap-btn" data-gs="${toHHMM(g.start)}" data-ge="${toHHMM(Math.min(g.end, g.start + 60))}">+ ${fmt12(toHHMM(g.start))} (${fmtDur(g.end - g.start)})</button>`).join("")
      : '<span class="muted">Schedule covers waking hours.</span>';

    // 7-day history strip
    const today = localDateStr();
    const weekEl = document.getElementById("week-grid");
    weekEl.innerHTML = "";
    let streak = 0;
    for (let i = 6; i >= 0; i--) {
      const ds = shiftDateStr(today, -i);
      const dayLabel = new Date(`${ds}T12:00:00`).toLocaleDateString([], { weekday: "narrow" });
      const doneCnt = blocks.filter((b) => isBlockDone(b.id, ds)).length;
      const pct = blocks.length ? Math.round((doneCnt / blocks.length) * 100) : 0;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `day-pill${ds === selectedDate ? " is-selected" : ""}`;
      btn.dataset.date = ds;
      btn.innerHTML = `<span>${dayLabel}</span><strong>${pct}%</strong>`;
      weekEl.appendChild(btn);
    }
    for (let i = 0; i < 30; i++) {
      const ds = shiftDateStr(today, -i);
      const anyDone = Object.values(state.doneByDate[ds] || {}).some(Boolean);
      if (anyDone) streak++;
      else if (i > 0) break;
    }
    document.getElementById("streak-text").textContent = `${streak}d streak`;

    // Category breakdown
    const sums = { Study: 0, College: 0, Health: 0, Meals: 0, Rest: 0 };
    blocks.forEach((b) => { sums[b.category] = (sums[b.category] || 0) + durMins(b); });
    const tot = Object.values(sums).reduce((a, b) => a + b, 0) || 1;
    document.getElementById("breakdown").innerHTML = Object.entries(sums).map(([cat, mins]) => {
      const pct = Math.round((mins / tot) * 100);
      return `
        <div class="bd-row">
          <span>${cat}</span>
          <div class="bd-track"><div class="bd-fill" style="width:${pct}%;background:${CAT_COLOR[cat]}"></div></div>
          <span class="mono muted">${fmtDur(mins)}</span>
        </div>
      `;
    }).join("");
  }

  function render() {
    document.getElementById("date-picker").value = selectedDate;
    renderNowStrip();
    renderTimeline();
    renderAside();
  }

  // Timeline click delegation
  document.getElementById("timeline").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-act]");
    if (!btn) return;
    const id = btn.dataset.id;
    const act = btn.dataset.act;
    if (act === "toggle") {
      toggleBlockDone(id);
    } else if (act === "delete") {
      state.blocks = state.blocks.filter((b) => b.id !== id);
      saveState();
      render();
      showToast("Block removed");
    } else if (act === "edit") {
      const b = state.blocks.find((x) => x.id === id);
      if (!b) return;
      document.getElementById("m-id").value = b.id;
      document.getElementById("m-title").value = b.title;
      document.getElementById("m-start").value = b.start;
      document.getElementById("m-end").value = b.end;
      document.getElementById("m-cat").value = b.category;
      document.getElementById("m-note").value = b.note || "";
      document.getElementById("edit-modal").hidden = false;
    }
  });

  // Inline quick add
  document.getElementById("quick-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.getElementById("q-title").value.trim();
    const start = document.getElementById("q-start").value;
    const end = document.getElementById("q-end").value;
    const category = document.getElementById("q-cat").value;
    if (!title || !start || !end || start === end) {
      showToast("Enter a title and different start/end times");
      return;
    }
    state.blocks.push({ id: `b_${Date.now().toString(36)}`, title, start, end, category, note: "" });
    saveState();
    document.getElementById("q-title").value = "";
    render();
    showToast("Added to routine");
  });

  // Edit modal
  const closeModal = () => { document.getElementById("edit-modal").hidden = true; };
  document.getElementById("close-modal").addEventListener("click", closeModal);
  document.getElementById("cancel-modal").addEventListener("click", closeModal);
  document.getElementById("edit-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const id = document.getElementById("m-id").value;
    const idx = state.blocks.findIndex((b) => b.id === id);
    if (idx < 0) return;
    state.blocks[idx] = {
      ...state.blocks[idx],
      title: document.getElementById("m-title").value.trim(),
      start: document.getElementById("m-start").value,
      end: document.getElementById("m-end").value,
      category: document.getElementById("m-cat").value,
      note: document.getElementById("m-note").value.trim(),
    };
    saveState();
    closeModal();
    render();
    showToast("Saved changes");
  });

  // Date navigation
  document.getElementById("prev-day").addEventListener("click", () => { selectedDate = shiftDateStr(selectedDate, -1); render(); });
  document.getElementById("next-day").addEventListener("click", () => { selectedDate = shiftDateStr(selectedDate, 1); render(); });
  document.getElementById("today-btn").addEventListener("click", () => { selectedDate = localDateStr(); render(); });
  document.getElementById("date-picker").addEventListener("change", (e) => {
    if (e.target.value) { selectedDate = e.target.value; render(); }
  });
  document.getElementById("week-grid").addEventListener("click", (e) => {
    const p = e.target.closest(".day-pill");
    if (p?.dataset.date) { selectedDate = p.dataset.date; render(); }
  });

  // Filters, search, reset, overlap shift, gap prefill
  document.querySelector(".filters").addEventListener("click", (e) => {
    const c = e.target.closest(".chip");
    if (!c) return;
    activeFilter = c.dataset.filter;
    document.querySelectorAll(".filters .chip").forEach((b) => b.classList.toggle("active", b === c));
    renderTimeline();
  });

  document.getElementById("search-input").addEventListener("input", (e) => {
    searchQuery = e.target.value.trim().toLowerCase();
    renderTimeline();
  });

  document.getElementById("show-all-btn").addEventListener("click", () => {
    activeFilter = "all";
    searchQuery = "";
    document.getElementById("search-input").value = "";
    document.querySelectorAll(".filters .chip").forEach((b) => b.classList.toggle("active", b.dataset.filter === "all"));
    renderTimeline();
  });

  document.getElementById("clear-day-btn").addEventListener("click", () => {
    delete state.doneByDate[selectedDate];
    saveState();
    render();
    showToast("Cleared ticks for this date");
  });

  document.getElementById("fix-overlap-btn").addEventListener("click", () => {
    const daytime = state.blocks.filter((b) => toMins(b.end) > toMins(b.start)).sort((a, b) => toMins(a.start) - toMins(b.start));
    const overnight = state.blocks.filter((b) => toMins(b.end) <= toMins(b.start));
    let cursor = 0;
    daytime.forEach((b) => {
      const len = durMins(b);
      if (toMins(b.start) < cursor) {
        b.start = toHHMM(cursor);
        b.end = toHHMM(Math.min(1435, cursor + len));
      }
      cursor = toMins(b.end) + 5;
    });
    state.blocks = [...daytime, ...overnight];
    saveState();
    render();
    showToast("Adjusted overlapping slots");
  });

  document.getElementById("gaps-list").addEventListener("click", (e) => {
    const g = e.target.closest(".gap-btn");
    if (!g) return;
    document.getElementById("q-start").value = g.dataset.gs;
    document.getElementById("q-end").value = g.dataset.ge;
    document.getElementById("q-title").focus();
  });

  document.getElementById("template-select").addEventListener("change", (e) => {
    const key = e.target.value;
    if (!TEMPLATES[key]) return;
    state.blocks = cloneBlocks(TEMPLATES[key]);
    saveState();
    e.target.value = "";
    render();
    showToast("Loaded starter template");
  });

  document.getElementById("day-note").addEventListener("input", (e) => {
    state.notesByDate[selectedDate] = e.target.value;
    saveState();
  });

  // Export & Import JSON
  document.getElementById("export-btn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `daily-routine-${selectedDate}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  });

  document.getElementById("import-input").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed.blocks)) throw new Error("Invalid file");
        state = {
          blocks: parsed.blocks,
          doneByDate: parsed.doneByDate || {},
          notesByDate: parsed.notesByDate || {},
          sprintsByDate: parsed.sprintsByDate || {},
        };
        saveState();
        render();
        showToast("Routine restored");
      } catch {
        showToast("Could not read JSON file");
      } finally {
        e.target.value = "";
      }
    };
    reader.readAsText(file);
  });

  // Focus Timer
  let timerMins = 25;
  let secsLeft = 25 * 60;
  let timerId = null;

  const paintTimer = () => {
    const m = Math.floor(secsLeft / 60);
    const s = secsLeft % 60;
    document.getElementById("timer-display").textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const playBell = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 660;
      gain.gain.setValueAtTime(0.14, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.55);
    } catch {}
  };

  document.querySelectorAll(".dur-btn").forEach((b) => {
    b.addEventListener("click", () => {
      if (timerId) { clearInterval(timerId); timerId = null; document.getElementById("timer-toggle").textContent = "Start"; }
      timerMins = Number(b.dataset.mins) || 25;
      secsLeft = timerMins * 60;
      document.querySelectorAll(".dur-btn").forEach((x) => x.classList.toggle("active", x === b));
      paintTimer();
    });
  });

  document.getElementById("timer-toggle").addEventListener("click", () => {
    const btn = document.getElementById("timer-toggle");
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
      btn.textContent = "Resume";
      return;
    }
    btn.textContent = "Pause";
    timerId = setInterval(() => {
      secsLeft--;
      if (secsLeft <= 0) {
        clearInterval(timerId);
        timerId = null;
        btn.textContent = "Start";
        secsLeft = timerMins * 60;
        state.sprintsByDate[selectedDate] = (state.sprintsByDate[selectedDate] || 0) + 1;
        saveState();
        playBell();
        renderNowStrip();
        showToast("Focus sprint completed");
      }
      paintTimer();
    }, 1000);
  });

  document.getElementById("timer-reset").addEventListener("click", () => {
    clearInterval(timerId);
    timerId = null;
    secsLeft = timerMins * 60;
    document.getElementById("timer-toggle").textContent = "Start";
    paintTimer();
  });

  render();
  paintTimer();
  setInterval(renderNowStrip, 15000);
})();
