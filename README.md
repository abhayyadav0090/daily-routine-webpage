# ChronoOS — Algorithmic Daily Routine & Circadian Productivity Engine

Redesigned from a static timetable into a B.Tech IT Final-Year Software Engineering Capstone running purely on client-side web technologies.

## Key Engineering Modules

- **Real-Time Circadian Execution Window**: Tracks local time against chronological routine blocks with live percentage ring progress and upcoming block preview.
- **$O(n \log n)$ Sweep-Line Interval Conflict Detection**: Automatically flags overlapping blocks during CRUD edits or preset switches, with one-click greedy conflict resolution (`Auto-Shift Conflicting Slots`).
- **Free-Slot Analyzer**: Scans waking hours (`06:00–24:00`) to detect unscheduled gaps $\ge 30\text{ min}$ and pre-fills new block creation into open windows.
- **24-Hour Cognitive Load & Recovery Wave**: Custom HTML5 `<canvas>` multi-series visualizer comparing scheduled cognitive strain (`1–5`) against recovery/health intervals.
- **Focus Sprint Timer & Persistence**: Built-in Pomodoro sprint timer (`25m / 50m / 15m`) with Web Audio chime, daily completion checkmarks, 7-day consistency strip, preset blueprints (`B.Tech Semester Day`, `Placement & DSA Prep`, `End-Sem Exam Sprint`), JSON export/import, and print layout.

## Stack

- Semantic HTML5, CSS Custom Properties (Dark/Light themes), Vanilla ES6+ JavaScript, Canvas 2D & SVG, `localStorage`, Web Audio API.

**Live Demo:** https://abhayyadav0090.github.io/daily-routine-webpage/
