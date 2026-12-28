import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { eventsData } from '../data/eventsData.js';

gsap.registerPlugin(ScrollTrigger);

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
];

const SHORT_MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

// Screwdriver resting pose neatly upright beside the right edge of the calendar (100% inside viewport)
const SCREWDRIVER_REST = { x: 8, y: 68, rotation: -38, scale: 1, opacity: 1 };

/**
 * Top-Right Calendar Icon -> Locked Calendar -> 4-Step Unscrew-to-Open Sequence.
 * - Initial resting state: compact NEXUS calendar icon button only (locked card, nut/bolt, screwdriver hidden).
 * - On click: Icon morphs into Locked Calendar (nut/bolt + screwdriver) -> Screwdriver engages & unscrews ->
 *   Nut/bolt detaches & drops with gravity -> Full interactive Calendar opens -> Close resets back to Icon.
 */
export function mountSpiralCalendar({ mode = 'home', onNavigate } = {}) {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const events = eventsData.events || [];
  const nextEvent = events[0] || {
    title: 'Upcoming NEXUS Event',
    displayDate: 'JAN 2027',
    dateISO: '2027-01-18',
    category: 'Technology',
    time: 'TBA',
    venue: 'NEXUS Lab',
    summary: '',
    image: './assets/events/tech-cultural-post.png'
  };

  // Parse next event date for mini widget
  const [yStr, mStr, dStr] = (nextEvent.dateISO || '2027-01-18').split('-');
  const nextYear = Number(yStr) || 2027;
  const nextMonthIdx = Math.max(0, (Number(mStr) || 1) - 1);
  const nextDay = Number(dStr) || 18;

  const eventDaysInDefaultMonth = new Set(
    events
      .filter((ev) => (ev.dateISO || '').startsWith(`${yStr}-${mStr}`))
      .map((ev) => Number(ev.dateISO.split('-')[2]))
  );

  // Build mini 14-day highlight matrix around the active month
  const miniCellsHTML = Array.from({ length: 14 }, (_, idx) => {
    const dayNum = idx + 10;
    const isEv = eventDaysInDefaultMonth.has(dayNum);
    return `<span class="sc-mini-cell ${isEv ? 'is-event' : ''}">${dayNum}</span>`;
  }).join('');

  // Dock container
  const dock = document.createElement('aside');
  dock.id = 'spiral-calendar-dock';
  dock.className = `spiral-cal-dock ${mode === 'events' ? 'is-visible' : ''}`;
  dock.setAttribute('aria-label', 'Upcoming Events Calendar');

  dock.innerHTML = `
    <!-- Initial Resting State: Compact Calendar Icon Button Only -->
    <button
      type="button"
      class="sc-icon-btn clickable"
      id="spiral-cal-icon-btn"
      aria-label="Open upcoming events calendar"
      title="Open Event Calendar"
    >
      <span class="sc-icon-pulse" aria-hidden="true"></span>
      <svg class="sc-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
        <rect x="3" y="4.5" width="18" height="16.5" rx="3" />
        <line x1="8" y1="2.2" x2="8" y2="6" stroke-linecap="round" />
        <line x1="16" y1="2.2" x2="16" y2="6" stroke-linecap="round" />
        <line x1="3" y1="9.5" x2="21" y2="9.5" />
      </svg>
      <span class="sc-icon-day">${String(nextDay).padStart(2, '0')}</span>
    </button>

    <!-- Expanded Locked Calendar Box + Screwdriver + Nut/Bolt (Hidden until icon clicked) -->
    <div class="sc-locked-stage" id="sc-locked-stage" aria-hidden="true">
      <div class="sc-screwdriver-wrap" id="sc-screwdriver-wrap" aria-hidden="true">
        <!-- Metallic Silver & Electric Cyan Screwdriver SVG (Tip aligned at 13px, 61px) -->
        <svg class="sc-screwdriver-svg" viewBox="0 0 120 120" fill="none">
          <defs>
            <linearGradient id="sdHandleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#354055" />
              <stop offset="45%" stop-color="#151B28" />
              <stop offset="100%" stop-color="#090D16" />
            </linearGradient>
            <linearGradient id="sdSteelGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#F2F4F8" />
              <stop offset="45%" stop-color="#9AA5B8" />
              <stop offset="100%" stop-color="#434C5C" />
            </linearGradient>
            <linearGradient id="sdCyanGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#3DC8FF" />
              <stop offset="50%" stop-color="#9FE4FF" />
              <stop offset="100%" stop-color="#1D8BB8" />
            </linearGradient>
          </defs>
          <!-- Diagonal screwdriver pointing down-left toward tip at (21.1, 98.9) -> (13px, 61px) in 74x74 -->
          <g transform="rotate(45 60 60)">
            <!-- Tip & magnetized hex collar -->
            <polygon points="57,104 63,104 61.2,115 58.8,115" fill="url(#sdSteelGrad)" stroke="#3DC8FF" stroke-width="0.9" />
            <!-- Chrome shaft -->
            <rect x="57.2" y="64" width="5.6" height="40" rx="1.5" fill="url(#sdSteelGrad)" stroke="#232A38" stroke-width="0.8" />
            <line x1="59" y1="66" x2="59" y2="102" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="1" />
            <!-- Bolster & cyan anodized ring -->
            <rect x="53" y="57" width="14" height="8" rx="2" fill="url(#sdSteelGrad)" stroke="#18202C" stroke-width="0.9" />
            <rect x="52" y="52" width="16" height="5" rx="1.5" fill="url(#sdCyanGrad)" />
            <!-- Fluted metallic-graphite handle -->
            <rect x="50" y="12" width="20" height="40" rx="7" fill="url(#sdHandleGrad)" stroke="#C9CED6" stroke-opacity="0.55" stroke-width="1.2" />
            <!-- Knurled grip grooves -->
            <g id="sc-sd-flutes">
              <line x1="55" y1="18" x2="55" y2="46" stroke="#3DC8FF" stroke-opacity="0.55" stroke-width="1.6" stroke-linecap="round" />
              <line x1="60" y1="16" x2="60" y2="48" stroke="#C9CED6" stroke-opacity="0.45" stroke-width="1.6" stroke-linecap="round" />
              <line x1="65" y1="18" x2="65" y2="46" stroke="#3DC8FF" stroke-opacity="0.55" stroke-width="1.6" stroke-linecap="round" />
            </g>
            <!-- Metallic pommel cap -->
            <rect x="53" y="8" width="14" height="6" rx="3" fill="url(#sdSteelGrad)" />
          </g>
        </svg>
      </div>

      <button type="button" class="spiral-cal-card clickable" id="spiral-cal-open-btn" aria-label="Unlock and open upcoming events calendar" tabindex="-1">
        <!-- Locking Metallic Hex Nut + Bolt Head at Top-Right Corner -->
        <div class="sc-screw-anchor" aria-hidden="true">
          <div class="sc-screw-hole"></div>
          <div class="sc-torque-ring" id="sc-torque-ring"></div>
          <div class="sc-nut-bolt" id="sc-nut-bolt">
            <!-- Hexagonal Metallic Nut Collar -->
            <svg class="sc-hex-nut" viewBox="0 0 28 28" aria-hidden="true">
              <defs>
                <linearGradient id="nutGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#F2F4F8" />
                  <stop offset="50%" stop-color="#8B949E" />
                  <stop offset="100%" stop-color="#303846" />
                </linearGradient>
              </defs>
              <polygon
                points="14,1.5 25,7.8 25,20.2 14,26.5 3,20.2 3,7.8"
                fill="url(#nutGrad)"
                stroke="#3DC8FF"
                stroke-opacity="0.7"
                stroke-width="1.2"
              />
            </svg>
            <!-- Bolt Head + Phillips Slot -->
            <div class="sc-screw-head">
              <div class="sc-screw-slot" id="sc-screw-slot"></div>
            </div>
          </div>
        </div>

        <div class="sc-cal-top">
          <span class="sc-cal-dot" aria-hidden="true"></span>
          <span class="sc-cal-eyebrow">EVENT CALENDAR</span>
        </div>

        <div class="sc-cal-main">
          <div class="sc-cal-date-box">
            <span class="sc-cal-day">${String(nextDay).padStart(2, '0')}</span>
            <span class="sc-cal-month">${SHORT_MONTHS[nextMonthIdx]}</span>
          </div>
          <div class="sc-cal-info">
            <div class="sc-cal-event-title">${nextEvent.title}</div>
          </div>
        </div>

        <div class="sc-cal-mini-grid" aria-hidden="true">${miniCellsHTML}</div>

        <div class="sc-cal-foot">
          <span>${events.length} SCHEDULED</span>
          <span id="sc-cal-action-label">LOCKED</span>
        </div>
      </button>
    </div>
  `;

  document.body.appendChild(dock);

  // Interactive Calendar Modal Overlay
  const modal = document.createElement('div');
  modal.id = 'calendar-overlay';
  modal.className = 'cal-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-hidden', 'true');
  modal.setAttribute('aria-label', 'NEXUS Event Calendar');

  modal.innerHTML = `
    <div class="cal-modal-panel" id="cal-modal-panel">
      <div class="cal-modal-head">
        <div class="cal-modal-title-wrap">
          <span class="section-eyebrow eyebrow-cyan">NEXUS // SCHEDULE</span>
          <h3>Upcoming Events Calendar</h3>
        </div>
        <button type="button" class="cal-modal-close clickable" id="cal-modal-close">CLOSE ✕</button>
      </div>
      <div class="cal-modal-grid">
        <div>
          <div class="cal-month-nav">
            <button type="button" class="cal-nav-btn clickable" id="cal-prev-month" aria-label="Previous month">← Prev</button>
            <span class="cal-month-label" id="cal-month-label">${MONTH_NAMES[nextMonthIdx]} ${nextYear}</span>
            <button type="button" class="cal-nav-btn clickable" id="cal-next-month" aria-label="Next month">Next →</button>
          </div>
          <div class="cal-weekdays" aria-hidden="true">
            <span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span><span>SUN</span>
          </div>
          <div class="cal-days-grid" id="cal-days-grid"></div>
        </div>
        <div class="cal-detail-card" id="cal-detail-card"></div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  let viewYear = nextYear;
  let viewMonth = nextMonthIdx;
  let selectedISO = nextEvent.dateISO;
  let isAnimating = false;
  let activeSequenceTl = null;

  const iconBtnEl = dock.querySelector('#spiral-cal-icon-btn');
  const lockedStageEl = dock.querySelector('#sc-locked-stage');
  const calCardEl = dock.querySelector('#spiral-cal-open-btn');
  const actionLabelEl = dock.querySelector('#sc-cal-action-label');
  const screwdriverEl = dock.querySelector('#sc-screwdriver-wrap');
  const sdFlutesEl = dock.querySelector('#sc-sd-flutes');
  const nutBoltEl = dock.querySelector('#sc-nut-bolt');
  const torqueRingEl = dock.querySelector('#sc-torque-ring');

  const modalPanelEl = modal.querySelector('#cal-modal-panel');
  const monthLabelEl = modal.querySelector('#cal-month-label');
  const daysGridEl = modal.querySelector('#cal-days-grid');
  const detailCardEl = modal.querySelector('#cal-detail-card');

  function renderDetail(ev) {
    if (!ev) return;
    detailCardEl.innerHTML = `
      <img src="${ev.image}" alt="${ev.title}" class="cal-detail-img" />
      <div class="cal-detail-body">
        <span class="event-cat-badge">${ev.category}</span>
        <h4>${ev.title}</h4>
        <div class="cal-detail-meta">${ev.displayDate} • ${ev.time} • ${ev.venue}</div>
        <p class="cal-detail-summary">${ev.summary}</p>
        ${
          mode === 'home' && onNavigate
            ? `<button type="button" class="btn-primary clickable" id="cal-modal-all-events">View All Events</button>`
            : ''
        }
      </div>
    `;
    const allBtn = detailCardEl.querySelector('#cal-modal-all-events');
    allBtn?.addEventListener('click', () => {
      closeModal(true);
      onNavigate('events');
    });
  }

  function renderCalendarGrid() {
    monthLabelEl.textContent = `${MONTH_NAMES[viewMonth]} ${viewYear}`;
    const firstDay = new Date(viewYear, viewMonth, 1);
    const startOffset = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const ymPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;

    const monthEventsByDay = new Map();
    events.forEach((ev) => {
      if ((ev.dateISO || '').startsWith(ymPrefix)) {
        const d = Number(ev.dateISO.split('-')[2]);
        monthEventsByDay.set(d, ev);
      }
    });

    const cells = [];
    for (let i = 0; i < startOffset; i += 1) {
      cells.push(`<div class="cal-day-btn is-empty" aria-hidden="true"></div>`);
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      const iso = `${ymPrefix}-${String(d).padStart(2, '0')}`;
      const ev = monthEventsByDay.get(d);
      const isSelected = iso === selectedISO;
      cells.push(`
        <button
          type="button"
          class="cal-day-btn ${ev ? 'has-event clickable' : ''} ${isSelected ? 'is-selected' : ''}"
          data-iso="${iso}"
          ${ev ? `aria-label="${ev.displayDate}: ${ev.title}"` : 'disabled'}
        >
          <span>${d}</span>
          ${ev ? '<span class="cal-day-pip" aria-hidden="true"></span>' : ''}
        </button>
      `);
    }
    daysGridEl.innerHTML = cells.join('');

    daysGridEl.querySelectorAll('.cal-day-btn.has-event').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedISO = btn.dataset.iso;
        const found = events.find((e) => e.dateISO === selectedISO);
        if (found) renderDetail(found);
        renderCalendarGrid();
      });
    });
  }

  renderCalendarGrid();
  renderDetail(events.find((e) => e.dateISO === selectedISO) || nextEvent);

  modal.querySelector('#cal-prev-month')?.addEventListener('click', () => {
    viewMonth -= 1;
    if (viewMonth < 0) {
      viewMonth = 11;
      viewYear -= 1;
    }
    renderCalendarGrid();
  });

  modal.querySelector('#cal-next-month')?.addEventListener('click', () => {
    viewMonth += 1;
    if (viewMonth > 11) {
      viewMonth = 0;
      viewYear += 1;
    }
    renderCalendarGrid();
  });

  function setCollapsedIconState(immediate = true) {
    dock.classList.remove('is-expanded');
    iconBtnEl?.classList.remove('is-busy');
    calCardEl?.classList.remove('is-unbolted', 'is-busy');
    if (actionLabelEl) actionLabelEl.textContent = 'LOCKED';
    lockedStageEl?.setAttribute('aria-hidden', 'true');

    if (immediate || prefersReduced) {
      gsap.set(iconBtnEl, { opacity: 1, scale: 1, pointerEvents: 'auto' });
      gsap.set(lockedStageEl, { opacity: 0, visibility: 'hidden', pointerEvents: 'none' });
      gsap.set(calCardEl, { scale: 0.25, opacity: 0 });
      gsap.set(nutBoltEl, { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1 });
      gsap.set(screwdriverEl, { ...SCREWDRIVER_REST, opacity: 0 });
    }
  }

  // Start strictly in the collapsed icon-only resting state
  setCollapsedIconState(true);

  /**
   * Full Click-to-Open Mechanical Sequence:
   * 1) Compact Icon morphs/expands into Locked Calendar (nut/bolt + resting screwdriver)
   * 2) Screwdriver engages onto bolt head & unscrews counter-clockwise
   * 3) Nut/bolt detaches & drops downward with gravity while screwdriver pulls back
   * 4) Only after nut/bolt has fallen away, Full Calendar modal opens
   */
  function openModal() {
    if (isAnimating || modal.classList.contains('is-open')) return;

    if (prefersReduced || !screwdriverEl || !nutBoltEl || !lockedStageEl || !iconBtnEl) {
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      return;
    }

    isAnimating = true;
    activeSequenceTl?.kill();
    iconBtnEl.classList.add('is-busy');
    calCardEl?.classList.add('is-busy');
    if (actionLabelEl) actionLabelEl.textContent = 'LOCKED';

    // Ensure dock is visible if triggered from Upcoming Events section
    dock.classList.add('is-visible', 'is-expanded');
    lockedStageEl.setAttribute('aria-hidden', 'false');

    // Reset sub-elements before starting Step 1
    gsap.set(nutBoltEl, { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1 });
    gsap.set(screwdriverEl, { ...SCREWDRIVER_REST, x: SCREWDRIVER_REST.x + 14, opacity: 0, scale: 0.85 });
    gsap.set(lockedStageEl, { opacity: 1, visibility: 'visible', pointerEvents: 'none' });
    gsap.set(calCardEl, { scale: 0.25, opacity: 0, transformOrigin: 'top right' });

    const tl = gsap.timeline({
      onComplete: () => {
        isAnimating = false;
        calCardEl?.classList.remove('is-busy');
      }
    });
    activeSequenceTl = tl;

    // STEP 1: Icon expands into Locked Calendar cover + Nut/Bolt fastened + Screwdriver rests beside it
    tl.to(iconBtnEl, {
      scale: 1.18,
      opacity: 0,
      duration: 0.2,
      ease: 'power2.in',
      onComplete: () => {
        gsap.set(iconBtnEl, { pointerEvents: 'none' });
      }
    })
      .to(
        calCardEl,
        {
          scale: 1,
          opacity: 1,
          duration: 0.36,
          ease: 'back.out(1.2)'
        },
        '-=0.08'
      )
      .to(
        screwdriverEl,
        {
          ...SCREWDRIVER_REST,
          duration: 0.32,
          ease: 'power2.out'
        },
        '-=0.18'
      )
      .to({}, { duration: 0.14 }) // Brief beat showing locked calendar + nut/bolt + screwdriver

      // STEP 2A: Screwdriver moves smoothly until tip aligns directly on the bolt head/nut
      .call(() => {
        if (actionLabelEl) actionLabelEl.textContent = 'UNLOCKING';
      })
      .to(screwdriverEl, {
        x: 0,
        y: 0,
        rotation: 0,
        scale: 1,
        duration: 0.4,
        ease: 'power2.inOut'
      })
      .fromTo(
        torqueRingEl,
        { scale: 0.55, opacity: 0.85 },
        { scale: 1.3, opacity: 0, duration: 0.26, ease: 'power2.out' },
        '-=0.08'
      )

      // STEP 2B: Rotate screwdriver & nut/bolt together counter-clockwise with subtle metallic jitter as bolt backs out
      .to(
        nutBoltEl,
        {
          rotation: -540,
          scale: 1.28,
          x: 3,
          y: -5,
          duration: 0.72,
          ease: 'power1.inOut'
        },
        'unscrew'
      )
      .to(
        screwdriverEl,
        {
          keyframes: [
            { x: 1, y: -1.5, rotation: -32, duration: 0.17, ease: 'power1.inOut' },
            { x: 2.5, y: -3, rotation: -14, duration: 0.14, ease: 'sine.inOut' },
            { x: 2, y: -4.5, rotation: -38, duration: 0.2, ease: 'power1.inOut' },
            { x: 3.5, y: -5.5, rotation: -22, duration: 0.21, ease: 'sine.out' }
          ]
        },
        'unscrew'
      )
      .to(
        sdFlutesEl,
        {
          keyframes: [
            { x: -3, duration: 0.18 },
            { x: 2.5, duration: 0.18 },
            { x: -3, duration: 0.18 },
            { x: 0, duration: 0.18 }
          ]
        },
        'unscrew'
      )

      // STEP 2C: Nut & bolt detach and fall downward with gravity while screwdriver pulls back to rest
      .add('drop')
      .to(
        nutBoltEl,
        {
          y: 195,
          x: 16,
          rotation: -760,
          scale: 0.82,
          opacity: 0,
          duration: 0.52,
          ease: 'power2.in'
        },
        'drop'
      )
      .to(
        screwdriverEl,
        {
          ...SCREWDRIVER_REST,
          duration: 0.44,
          ease: 'power2.out'
        },
        'drop+=0.06'
      )

      // STEP 3: Only AFTER nut/bolt has fallen away, open/unfold the full calendar
      .call(() => {
        calCardEl?.classList.add('is-unbolted');
        if (actionLabelEl) actionLabelEl.textContent = 'UNLOCKED';
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
      })
      .fromTo(
        calCardEl,
        { scale: 0.97 },
        { scale: 1.02, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.out' }
      )
      .fromTo(
        modalPanelEl,
        {
          opacity: 0,
          scale: 0.84,
          y: -26,
          rotationX: -14,
          transformPerspective: 1100,
          transformOrigin: 'top center'
        },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          rotationX: 0,
          duration: 0.42,
          ease: 'power3.out'
        },
        '-=0.22'
      );
  }

  function closeModal(immediate = false) {
    if (!modal.classList.contains('is-open')) return;
    activeSequenceTl?.kill();
    isAnimating = false;

    if (immediate || prefersReduced) {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      setCollapsedIconState(true);
      return;
    }

    isAnimating = true;
    const closeTl = gsap.timeline({
      onComplete: () => {
        isAnimating = false;
        setCollapsedIconState(true);
      }
    });

    closeTl
      .to(modalPanelEl, {
        opacity: 0,
        scale: 0.88,
        y: -16,
        rotationX: -10,
        duration: 0.24,
        ease: 'power2.in',
        onComplete: () => {
          modal.classList.remove('is-open');
          modal.setAttribute('aria-hidden', 'true');
        }
      })
      .to(
        screwdriverEl,
        {
          opacity: 0,
          scale: 0.85,
          duration: 0.18,
          ease: 'power2.in'
        },
        '-=0.1'
      )
      .to(
        calCardEl,
        {
          scale: 0.25,
          opacity: 0,
          duration: 0.24,
          ease: 'power2.in'
        },
        '<'
      )
      .fromTo(
        iconBtnEl,
        { scale: 0.78, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.26,
          ease: 'back.out(1.5)',
          onStart: () => {
            gsap.set(iconBtnEl, { pointerEvents: 'auto' });
          }
        },
        '-=0.06'
      );
  }

  iconBtnEl?.addEventListener('click', openModal);
  calCardEl?.addEventListener('click', openModal);
  modal.querySelector('#cal-modal-close')?.addEventListener('click', () => closeModal(false));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal(false);
  });
  const onEsc = (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal(false);
  };
  window.addEventListener('keydown', onEsc);

  // =========================================================================
  // SCROLL VISIBILITY (Home after RC car section / Always pinned on Events)
  // =========================================================================
  const cleanups = [];

  if (mode === 'events') {
    dock.classList.add('is-visible');
  } else {
    const mainContent = document.getElementById('main-content');
    const introSection = document.getElementById('intro-section');

    if (!introSection) {
      dock.classList.add('is-visible');
    } else if (mainContent) {
      const st = ScrollTrigger.create({
        trigger: mainContent,
        start: 'top 92%',
        end: 'bottom top',
        onEnter: () => {
          dock.classList.add('is-visible');
        },
        onLeaveBack: () => {
          dock.classList.remove('is-visible');
        }
      });
      cleanups.push(() => st.kill());
    }
  }

  return {
    openCalendar: openModal,
    closeCalendar: () => closeModal(false),
    destroy() {
      cleanups.forEach((fn) => fn());
      activeSequenceTl?.kill();
      window.removeEventListener('keydown', onEsc);
      dock.remove();
      modal.remove();
    }
  };
}
