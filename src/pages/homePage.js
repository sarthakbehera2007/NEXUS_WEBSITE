import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { nexusData } from '../data/data.js';
import { eventsData } from '../data/eventsData.js';
import { initIntro } from '../scenes/intro.js';
import { renderTeamFlipCards, initTeamFlipInteractions } from './subPages.js';
import { mountSpiralCalendar } from '../ui/spiralCalendar.js';

gsap.registerPlugin(ScrollTrigger, SplitText, MotionPathPlugin);

export function renderHomeMarkup(showIntro) {
  const introHTML = showIntro
    ? `
      <section id="intro-section" class="intro-section" aria-label="NEXUS Pinned Intro">
        <div class="intro-stage" id="intro-stage">
          <button type="button" id="skip-intro-btn" class="skip-intro-btn clickable">Skip intro</button>
          <div class="car-warm-glow" aria-hidden="true"></div>
          <div class="car-frame-box" id="car-frame-box">
            <canvas id="intro-canvas" class="intro-canvas"></canvas>
            <svg id="leader-overlay" class="leader-overlay" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid meet" aria-hidden="true"></svg>
          </div>
          <!-- Full-Screen Drive Layer (100vw x 100vh, unclipped) -->
          <div class="drive-layer" id="drive-layer" aria-hidden="true">
            <svg class="drive-svg-defs" width="0" height="0" aria-hidden="true">
              <defs>
                <filter id="drive-motion-blur" x="-30%" y="-20%" width="160%" height="140%">
                  <feGaussianBlur id="drive-blur-node" in="SourceGraphic" stdDeviation="0 0" />
                </filter>
              </defs>
            </svg>
            <!-- Two thin orange trails from rear wheels (behind car, angled to trajectory) -->
            <div class="drive-trails" id="drive-trails">
              <div class="drive-trail-wrap drive-trail-wrap-1"><div class="drive-trail" id="drive-trail-1"></div></div>
              <div class="drive-trail-wrap drive-trail-wrap-2"><div class="drive-trail" id="drive-trail-2"></div></div>
            </div>
            <div class="drive-car-actor" id="drive-car-actor">
              <img src="./assets/car-drive.png" alt="" class="drive-reflection" id="drive-reflection" />
              <img src="./assets/car-drive.png" alt="NEXUS F1 RC Car launching" class="drive-car-img" id="drive-car-img" />
              <div class="drive-headlight drive-headlight-l" id="drive-headlight-l"></div>
              <div class="drive-headlight drive-headlight-r" id="drive-headlight-r"></div>
            </div>
          </div>
          <div class="tx-rig" id="tx-rig" aria-hidden="true">
            <div class="tx-inner">
              <img src="./assets/transmitter.webp" alt="RC Transmitter" class="tx-img" />
              <div class="tx-oled">
                <div class="tx-oled-state" id="tx-oled-state">BINDING...</div>
                <div class="tx-oled-track"><div class="tx-oled-bar" id="tx-oled-bar"></div></div>
                <div class="tx-oled-meta" id="tx-oled-meta">2.4GHZ FHSS-4</div>
              </div>
            </div>
          </div>
          <div class="reveal-overlay" id="reveal-overlay">
            <img src="./nexus-logo.svg" alt="NEXUS Emblem" class="reveal-logo" id="reveal-logo" />
            <h1 class="reveal-wordmark" id="reveal-wordmark">NEXUS</h1>
            <p class="reveal-tagline" id="reveal-tagline">Assemble. Activate. Launch.</p>
          </div>
        </div>
      </section>
    `
    : '';

  const facultyCards = nexusData.faculty
    .map(
      (f) => `
      <article class="faculty-card">
        <div class="faculty-photo-wrap">
          <img src="${f.photo}" alt="${f.name}" class="faculty-photo" loading="lazy" />
          <div class="faculty-scan-line" aria-hidden="true"></div>
          ${f.isSample ? '<span class="sample-badge">SAMPLE</span>' : ''}
        </div>
        <div class="faculty-meta">
          <h3 class="faculty-name">${f.name}</h3>
          <p class="faculty-role">${f.designation}</p>
          <p class="faculty-dept">${f.department}</p>
        </div>
      </article>
    `
    )
    .join('');

  const teamCards = nexusData.team
    .map(
      (m, i) => `
      <article class="team-stack-card" data-card-idx="${i}">
        <div class="team-card-top">
          ${m.isSample ? '<span class="sample-badge">SAMPLE</span>' : ''}
          <span class="team-board-pill">${m.board}</span>
        </div>
        <div class="team-card-grid">
          <img src="${m.photo}" alt="${m.name}" class="team-member-photo" loading="lazy" />
          <div class="team-board-box">
            <img src="${m.boardPhoto}" alt="${m.board} development board" class="team-board-photo" loading="lazy" />
            <span class="board-caption">DEV BOARD: ${m.board}</span>
          </div>
        </div>
        <div class="team-card-footer">
          <div>
            <h3 class="team-member-name">${m.name}</h3>
            <p class="team-member-role">${m.role}</p>
          </div>
          <a href="${m.linkedin}" class="btn-outline clickable" aria-label="LinkedIn for ${m.name}">LinkedIn</a>
        </div>
      </article>
    `
    )
    .join('');

  const achievementCards = nexusData.achievements
    .map(
      (a, idx) => `
      <article class="ms-ach-card">
        <div class="ms-ach-media">
          <img
            src="${a.image}"
            alt="${a.team ? `${a.team} — ${a.eventName || a.title} (${a.venue}, ${a.year})` : a.title}"
            class="ms-ach-img ${!a.isSample ? 'is-real-photo' : ''}"
            loading="lazy"
          />
        </div>
        <div class="ms-ach-body">
          <div class="ms-ach-meta-row">
            <span class="ms-ach-position">${a.position || `0${idx + 1}`}</span>
            <span class="ms-ach-year">${a.year || '2026'}</span>
          </div>
          <h3 class="ms-ach-title">${a.eventName || a.title}</h3>
          <p class="ms-ach-detail">${a.detail}</p>
        </div>
      </article>
    `
    )
    .join('');

  const flightCards = nexusData.events
    .slice(0, 3)
    .map((ev, i) => {
      const side = i === 1 ? 'is-left' : 'is-right';
      return `
      <article class="flight-card ${side}" data-fl-card="${i}">
        <div class="flight-card-photo-wrap">
          <img src="${ev.photo}" alt="${ev.title}" class="flight-card-photo" loading="lazy" />
          ${ev.isSample ? '<span class="sample-badge">SAMPLE</span>' : ''}
        </div>
        <div class="flight-card-body">
          <span class="event-date">${ev.date}</span>
          <h3 class="event-title">${ev.title}</h3>
          <p class="event-summary">${ev.summary}</p>
        </div>
      </article>
    `;
    })
    .join('');

  return `
    ${introHTML}
    <div id="main-content" class="main-content">
      <!-- 1. ABOUT -->
      <section id="about-section" class="section-block section-graphite">
        <div class="container">
          <span class="section-eyebrow">${nexusData.about.eyebrow}</span>
          <h2 class="about-heading" id="about-heading">${nexusData.about.heading}</h2>
          <p class="about-body">${nexusData.about.body}</p>
        </div>
      </section>

      <!-- 2. MEET OUR FACULTY (Clean Curved Edge + Off-white #EEF1F5) -->
      <section id="faculty-section" class="section-offwhite-wrap">
        <svg class="section-curve section-curve-top" viewBox="0 0 1440 72" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0,72 C360,0 1080,0 1440,72 L1440,72 L0,72 Z" fill="#EEF1F5" />
        </svg>
        <div class="section-block section-offwhite">
          <div class="container">
            <span class="section-eyebrow eyebrow-light">02 // MEET OUR FACULTY</span>
            <h2 class="section-heading heading-light">The mentors behind the machines.</h2>
            <div class="faculty-grid">${facultyCards}</div>
          </div>
        </div>
        <svg class="section-curve section-curve-bottom" viewBox="0 0 1440 72" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0,0 C360,72 1080,72 1440,0 L1440,0 L0,0 Z" fill="#EEF1F5" />
        </svg>
      </section>

      <!-- 3. TEAM PREVIEW (4 / 2 / 1 Grid of 4:5 3D Flip Cards) -->
      <section id="team-preview-section" class="section-block section-black">
        <div class="container">
          <div class="section-head-row">
            <div>
              <span class="section-eyebrow">03 // TEAM</span>
              <h2 class="section-heading">The people who build.</h2>
              <p class="section-sub">Hover, focus, or tap any development board card to reveal its engineer.</p>
            </div>
            <a href="#/team" data-route="team" class="text-link clickable">View full Team page →</a>
          </div>
          <div class="team-flip-grid">${renderTeamFlipCards()}</div>
        </div>
      </section>

      <!-- 4. ACHIEVEMENTS (Motorsport Engineering Card Grid Preview) -->
      <section id="achievements-preview-section" class="ms-section ms-section-alt">
        <div class="ms-container">
          <div class="ms-section-head">
            <div>
              <span class="ms-eyebrow">04 // ACHIEVEMENTS</span>
              <h2 class="ms-heading">Built, tested, proven.</h2>
            </div>
            <a href="#/achievements" data-route="achievements" class="ms-btn-secondary clickable">
              All achievements
            </a>
          </div>
          <div class="ms-ach-grid">${achievementCards}</div>
        </div>
      </section>

      <!-- 5. COMBINED FLIGHT LOG + DRONE S-PATH LANDING (Pure #000000) -->
      <section id="flight-log-section" class="flight-log-section">
        <div class="flight-log-header">
          <span class="section-eyebrow eyebrow-cyan">05 // FLIGHT LOG &amp; LANDING</span>
          <h2 class="section-heading">Flight log</h2>
        </div>

        <div class="flight-arena" id="flight-arena">
          <!-- Invisible S-curve path (no dashed orange trail) -->
          <svg
            class="flight-path-svg"
            id="flight-path-svg"
            viewBox="0 0 1200 1480"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              id="flight-path-ref"
              d="M 220 140 C 140 270, 260 390, 620 460 C 980 530, 1040 690, 920 810 C 780 940, 230 940, 230 1090 C 230 1200, 480 1245, 600 1270"
              fill="none"
              stroke="none"
            />
          </svg>

          <!-- 3 Event Cards spaced down the page: Right, Left, Right -->
          <div class="flight-cards-layer">${flightCards}</div>

          <!-- Single Drone Actor with 4 spinning prop blur discs & soft ground shadow -->
          <div class="fl-drone" id="fl-drone" aria-hidden="true">
            <div class="fl-drone-shadow" id="fl-drone-shadow"></div>
            <div class="fl-drone-body" id="fl-drone-body">
              <img src="./assets/drone-fly.png" alt="" class="fl-drone-img fl-drone-fly" id="fl-drone-fly" />
              <img src="./assets/drone-still.png" alt="" class="fl-drone-img fl-drone-still" id="fl-drone-still" />
              <!-- 4 semi-transparent spinning prop blur discs over each motor -->
              <div class="fl-props" id="fl-props">
                <span class="fl-prop fl-prop-fl"></span>
                <span class="fl-prop fl-prop-fr"></span>
                <span class="fl-prop fl-prop-rl"></span>
                <span class="fl-prop fl-prop-rr"></span>
              </div>
            </div>
          </div>

          <!-- Landing Pad at bottom centre -->
          <div class="flight-pad-stage" id="flight-pad-stage">
            <div class="flight-pad-glow" id="flight-pad-glow" aria-hidden="true"></div>
            <div class="flight-dust-ring" id="flight-dust-ring" aria-hidden="true"></div>
            <div class="flight-pad-pulse" id="flight-pad-pulse" aria-hidden="true"></div>
            <img src="./assets/landing-pad.png" alt="Drone landing pad" class="flight-pad-img" id="flight-pad-img" />
          </div>
        </div>

        <div class="flight-log-footer" id="flight-log-footer">
          <p class="drone-status" id="flight-status">Cleared for landing.</p>
          <a href="#/events" data-route="events" class="btn-primary clickable" id="view-all-events-btn">
            View all events
          </a>
        </div>
      </section>

      <!-- 6. UPCOMING EVENTS (Right after Drone Landing Section) -->
      <section id="upcoming-events-section" class="upcoming-events-section">
        <div class="container">
          <div class="upcoming-events-header">
            <div>
              <span class="section-eyebrow eyebrow-cyan">06 // UPCOMING EVENTS</span>
              <h2 class="section-heading">${eventsData.upcomingHeading}</h2>
              <p class="section-sub">${eventsData.upcomingSubheading}</p>
            </div>
            <button
              type="button"
              id="upcoming-calendar-btn"
              class="upcoming-calendar-trigger clickable"
              aria-label="Open upcoming events calendar"
            >
              <svg class="upcoming-cal-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <rect x="3" y="4" width="18" height="18" rx="3" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
                <circle cx="12" cy="15.5" r="1.5" fill="currentColor" stroke="none" />
              </svg>
              <span>Event Calendar</span>
            </button>
          </div>

          ${(() => {
      const featured =
        eventsData.events.find((ev) => ev.featuredOnHome) || eventsData.events[0];
      if (!featured) return '';
      return `
              <article class="upcoming-featured-card" id="upcoming-featured-card">
                <div class="upcoming-featured-media">
                  <img
                    src="${featured.image}"
                    alt="${featured.title}"
                    class="upcoming-featured-img"
                    loading="lazy"
                  />
                  <div class="upcoming-featured-badges">
                    <span class="event-cat-badge">${featured.category}</span>
                    ${featured.isSample ? '<span class="sample-badge">SAMPLE</span>' : ''}
                  </div>
                </div>
                <div class="upcoming-featured-body">
                  <div>
                    <div class="upcoming-meta-strip">
                      <span class="upcoming-meta-date">${featured.displayDate}</span>
                      <span>${featured.time}</span>
                      <span>${featured.venue}</span>
                    </div>
                    <h3 class="upcoming-card-title">${featured.title}</h3>
                    <p class="upcoming-card-summary">${featured.summary}</p>
                  </div>
                  <div class="upcoming-card-actions">
                    <button type="button" id="upcoming-card-cal-btn" class="btn-outline clickable">
                      View Event Dates
                    </button>
                    <a href="#/events" data-route="events" class="btn-primary clickable" id="upcoming-view-all-btn">
                      View All Events
                    </a>
                  </div>
                </div>
              </article>
            `;
    })()}

          <div class="upcoming-footer-cta">
            <a href="#/events" data-route="events" class="text-link clickable" data-route-link="events">
              Explore full continuous events schedule →
            </a>
          </div>
        </div>
      </section>
    </div>
  `;
}

export function initHomePage(assets, globalUI, lenis, onNavigate, showIntro) {
  const cleanups = [];

  if (showIntro && assets) {
    initIntro(assets, globalUI, lenis);
  } else {
    globalUI.setNavbarVisible(true);
  }

  // Wire route links inside Home
  document.querySelectorAll('#app-viewport [data-route]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      onNavigate(el.dataset.route);
    });
  });

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isPhone = window.innerWidth < 768;

  // 0. Line-by-line section heading reveals (power3.out)
  if (!prefersReduced) {
    gsap.utils.toArray('#app-viewport .section-heading').forEach((heading) => {
      const splitH = new SplitText(heading, { type: 'lines' });
      gsap.set(splitH.lines, { opacity: 0, y: 22 });
      const tw = gsap.to(splitH.lines, {
        opacity: 1,
        y: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: heading,
          start: 'top 85%',
          toggleActions: 'play none none reverse'
        }
      });
      cleanups.push(() => tw.scrollTrigger?.kill());
    });
  }

  // 1. About: heading words brighten on scroll
  const aboutHeading = document.getElementById('about-heading');
  if (aboutHeading) {
    const splitAbout = new SplitText(aboutHeading, { type: 'words', wordsClass: 'about-word' });
    if (prefersReduced) {
      gsap.set(splitAbout.words, { opacity: 1 });
    } else {
      gsap.set(splitAbout.words, { opacity: 0.2 });
      const tw = gsap.to(splitAbout.words, {
        opacity: 1,
        stagger: 0.08,
        ease: 'none',
        scrollTrigger: {
          trigger: '#about-section',
          start: 'top 75%',
          end: 'center 45%',
          scrub: true
        }
      });
      cleanups.push(() => tw.scrollTrigger?.kill());
    }
  }

  // 2. Faculty: photo wipe + orange scan line
  const facultyCards = gsap.utils.toArray('.faculty-card');
  facultyCards.forEach((card, i) => {
    const photo = card.querySelector('.faculty-photo');
    const scan = card.querySelector('.faculty-scan-line');
    if (prefersReduced) {
      gsap.set(photo, { clipPath: 'inset(0 0 0 0)' });
      return;
    }
    gsap.set(photo, { clipPath: 'inset(0 0 100% 0)' });
    gsap.set(scan, { yPercent: -10, opacity: 0 });
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: card,
        start: 'top 82%',
        toggleActions: 'play none none reverse'
      },
      delay: i * 0.1
    });
    tl.to(scan, { opacity: 1, duration: 0.12 }, 0)
      .to(photo, { clipPath: 'inset(0 0 0% 0)', duration: 0.75, ease: 'power3.out' }, 0)
      .to(scan, { top: '100%', duration: 0.75, ease: 'power3.out' }, 0)
      .to(scan, { opacity: 0, duration: 0.2 }, 0.65);
    cleanups.push(() => tl.scrollTrigger?.kill());
  });

  // 3. Team: 4/2/1 3D flip cards
  initTeamFlipInteractions();

  // 4. Achievements: clean subtle stagger reveal on scroll
  const msAchCards = gsap.utils.toArray('#achievements-preview-section .ms-ach-card');
  if (!prefersReduced && msAchCards.length) {
    msAchCards.forEach((card, idx) => {
      gsap.set(card, { opacity: 0, y: 24 });
      const tw = gsap.to(card, {
        opacity: 1,
        y: 0,
        duration: 0.6,
        delay: (idx % 2) * 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: card,
          start: 'top 86%',
          toggleActions: 'play none none reverse'
        }
      });
      cleanups.push(() => tw.scrollTrigger?.kill());
    });
  }

  // 5. Combined Flight Log + Drone S-Path Landing (realistic bank, pitch, hover, prop discs, exact landing order)
  const flDrone = document.getElementById('fl-drone');
  const flBody = document.getElementById('fl-drone-body');
  const flShadow = document.getElementById('fl-drone-shadow');
  const flProps = document.getElementById('fl-props');
  const flFly = document.getElementById('fl-drone-fly');
  const flStill = document.getElementById('fl-drone-still');
  const flPathRef = document.getElementById('flight-path-ref');
  const flPadGlow = document.getElementById('flight-pad-glow');
  const flPadImg = document.getElementById('flight-pad-img');
  const flCards = gsap.utils.toArray('.flight-card');
  const flPadPulse = document.getElementById('flight-pad-pulse');
  const flDustRing = document.getElementById('flight-dust-ring');
  const flStatus = document.getElementById('flight-status');
  const flViewBtn = document.getElementById('view-all-events-btn');

  if (flDrone && flPathRef) {
    if (prefersReduced) {
      gsap.set(flFly, { opacity: 0 });
      gsap.set(flStill, { opacity: 1 });
      gsap.set(flProps, { opacity: 0 });
      gsap.set(flDrone, { left: '50%', top: '87%', xPercent: -50, yPercent: -50, rotation: 0, scale: 1 });
      gsap.set(flShadow, { scale: 0.65, opacity: 0.65 });
      gsap.set(flCards, { opacity: 1, x: 0 });
      gsap.set([flStatus, flViewBtn], { opacity: 1, y: 0 });
    } else {
      gsap.set(flFly, { opacity: 1 });
      gsap.set(flStill, { opacity: 0 });
      gsap.set(flProps, { opacity: 0.85 });
      gsap.set(flPadGlow, { opacity: 0.15 });
      gsap.set(flPadPulse, { scale: 0.78, opacity: 0 });
      gsap.set(flDustRing, { scale: 0.55, opacity: 0 });
      gsap.set(flShadow, { scale: 1.25, opacity: 0.22 });
      gsap.set([flStatus, flViewBtn], { opacity: 0, y: 14 });

      // First event card visible as soon as "Flight log" appears; cards 2 & 3 slide in as drone passes
      gsap.set(flCards[0], { opacity: 1, x: 0, y: 0 });
      flCards.slice(1).forEach((card) => {
        if (isPhone) {
          gsap.set(card, { opacity: 0, x: 0, y: 24 });
        } else {
          const fromX = card.classList.contains('is-left') ? -42 : 42;
          gsap.set(card, { opacity: 0, x: fromX });
        }
      });

      // Position drone visibly at start of S-curve immediately
      gsap.set(flDrone, {
        motionPath: {
          path: flPathRef,
          align: flPathRef,
          alignOrigin: [0.5, 0.5],
          start: 0,
          end: 0
        },
        opacity: 1,
        scale: 0.92
      });

      // State for time-based hover & velocity-based bank/pitch
      let lastX = 0;
      let lastP = 0;
      let targetBank = 0;
      let curBank = 0;
      let targetPitch = 0;
      let curPitch = 0;
      let currentProgress = 0;

      const tickerFn = (time) => {
        const landed = currentProgress >= 0.90;
        const propSpin = landed ? 0 : Math.max(0, 1 - Math.max(0, (currentProgress - 0.86) / 0.04));

        // Smooth inertia damping for bank (up to ±15 deg) and pitch
        curBank += (targetBank - curBank) * 0.14;
        curPitch += (targetPitch - curPitch) * 0.12;
        targetBank *= 0.88;
        targetPitch *= 0.88;

        // Time-based hover: 6px bob and 1 deg sway while airborne
        const bobAmp = landed ? 0 : 6 * (1 - Math.max(0, (currentProgress - 0.82) / 0.08));
        const swayAmp = landed ? 0 : 1 * (1 - Math.max(0, (currentProgress - 0.82) / 0.08));
        const bobY = Math.sin(time * 2.4) * bobAmp;
        const swayR = Math.sin(time * 1.7) * swayAmp;

        if (flBody) {
          flBody.style.transform = `translate3d(0, ${bobY.toFixed(2)}px, 0) rotate(${(curBank + swayR).toFixed(2)}deg) scaleY(${(1 - Math.abs(curPitch) * 0.035).toFixed(3)})`;
        }
        if (flProps) {
          const flicker = landed ? 0 : (0.55 + Math.abs(Math.sin(time * 48)) * 0.4) * propSpin;
          flProps.style.opacity = flicker.toFixed(2);
        }
      };
      gsap.ticker.add(tickerFn);
      cleanups.push(() => gsap.ticker.remove(tickerFn));

      const droneTl = gsap.timeline({
        scrollTrigger: {
          trigger: '#flight-log-section',
          start: 'top 55%',
          end: 'bottom 88%',
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            currentProgress = p;
            const rect = flDrone.getBoundingClientRect();
            const dx = rect.left - lastX;
            const dp = Math.abs(p - lastP);
            lastX = rect.left;
            lastP = p;

            if (p < 0.78) {
              // Bank up to ±15° from sideways speed
              targetBank = Math.max(-15, Math.min(15, dx * 0.65));
              // Slight forward pitch when scrolling fast
              targetPitch = Math.min(1, dp * 35);
            } else {
              // Level out near/over pad
              targetBank = 0;
              targetPitch = 0;
            }
          }
        }
      });

      // 0 -> 0.76: Glide along invisible S-curve (depth scale 0.9 -> 1.05), opposite each card
      droneTl.to(
        flDrone,
        {
          motionPath: {
            path: flPathRef,
            align: flPathRef,
            alignOrigin: [0.5, 0.5],
            autoRotate: false
          },
          duration: 0.76,
          ease: 'none'
        },
        0
      );
      droneTl
        .fromTo(flDrone, { scale: 0.9 }, { scale: 1.05, duration: 0.45, ease: 'sine.inOut' }, 0)
        .to(flDrone, { scale: 1.0, duration: 0.31, ease: 'sine.inOut' }, 0.45);

      // Cards 2 & 3 slide in from their own side as the drone passes, and stay visible
      const cardStarts = [0.32, 0.56];
      flCards.slice(1).forEach((card, i) => {
        droneTl.to(
          card,
          { opacity: 1, x: 0, y: 0, duration: 0.1, ease: 'power3.out' },
          cardStarts[i]
        );
      });

      // LANDING SEQUENCE (in exact order):
      // 0.76-0.82: Brief hover above pad with small left/right correction
      droneTl.to(
        flDrone,
        {
          keyframes: [
            { xPercent: -4, duration: 0.02, ease: 'sine.inOut' },
            { xPercent: 3, duration: 0.02, ease: 'sine.inOut' },
            { xPercent: 0, duration: 0.02, ease: 'power2.out' }
          ]
        },
        0.76
      );

      // 0.82-0.89: Descend slowly onto pad surface; shadow shrinks & darkens; pad ring brightens
      droneTl
        .to(flDrone, { y: '+=46', duration: 0.07, ease: 'power2.out' }, 0.82)
        .to(flShadow, { scale: 0.68, opacity: 0.68, duration: 0.07, ease: 'power2.out' }, 0.82)
        .to(flPadGlow, { opacity: 1, duration: 0.07, ease: 'power2.out' }, 0.82);

      // 0.89-0.93: Touch down with 4px settle, crossfade single drone to still, one dust ring + one ring pulse
      droneTl
        .to(flDrone, { y: '+=4', duration: 0.015, ease: 'power1.in' }, 0.89)
        .to(flDrone, { y: '-=4', duration: 0.02, ease: 'back.out(1.4)' }, 0.905)
        .to(flFly, { opacity: 0, duration: 0.03, ease: 'none' }, 0.89)
        .to(flStill, { opacity: 1, duration: 0.03, ease: 'none' }, 0.89)
        .fromTo(
          flPadPulse,
          { scale: 0.82, opacity: 0.92 },
          { scale: 1.32, opacity: 0, duration: 0.06, ease: 'power2.out' },
          0.895
        )
        .fromTo(
          flDustRing,
          { scale: 0.55, opacity: 0.58 },
          { scale: 1.48, opacity: 0, duration: 0.07, ease: 'power2.out' },
          0.895
        );

      // 0.93-1.0: "Cleared for landing." and "View all events" button fade in
      droneTl.to(
        [flStatus, flViewBtn],
        { opacity: 1, y: 0, duration: 0.06, stagger: 0.02, ease: 'power3.out' },
        0.935
      );

      // Refresh ScrollTrigger once landing pad image finishes loading and on resize
      const onRefresh = () => ScrollTrigger.refresh();
      if (flPadImg && !flPadImg.complete) {
        flPadImg.addEventListener('load', onRefresh, { once: true });
      }
      window.addEventListener('resize', onRefresh);
      cleanups.push(() => window.removeEventListener('resize', onRefresh));
      cleanups.push(() => droneTl.scrollTrigger?.kill());
    }
  }

  // 6. Animated Spiral Calendar (reveals right after RC car intro, top-right anchor) + Upcoming Events section
  const spiralCal = mountSpiralCalendar({ mode: 'home', onNavigate });
  cleanups.push(() => spiralCal.destroy());

  document.getElementById('upcoming-calendar-btn')?.addEventListener('click', () => {
    spiralCal.openCalendar();
  });
  document.getElementById('upcoming-card-cal-btn')?.addEventListener('click', () => {
    spiralCal.openCalendar();
  });

  const upcomingCard = document.getElementById('upcoming-featured-card');
  if (upcomingCard && !prefersReduced) {
    gsap.set(upcomingCard, { opacity: 0, y: 28 });
    const upTw = gsap.to(upcomingCard, {
      opacity: 1,
      y: 0,
      duration: 0.75,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '#upcoming-events-section',
        start: 'top 78%',
        toggleActions: 'play none none reverse'
      }
    });
    cleanups.push(() => upTw.scrollTrigger?.kill());
  }

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
