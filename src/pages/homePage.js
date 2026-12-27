import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { nexusData } from '../data/data.js';
import { initIntro } from '../scenes/intro.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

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
      <article class="ach-card ${idx % 2 === 0 ? 'is-left' : 'is-right'}">
        <div class="ach-card-head">
          ${a.isSample ? '<span class="sample-badge">SAMPLE</span>' : ''}
          <span class="ach-index">0${idx + 1}</span>
        </div>
        <div class="ach-metric" data-target="${a.metric}">${a.displayZero}</div>
        <h3 class="ach-title">${a.title}</h3>
        <p class="ach-detail">${a.detail}</p>
      </article>
    `
    )
    .join('');

  const eventRows = nexusData.events
    .map(
      (ev) => `
      <article class="event-item">
        <div class="event-dot" aria-hidden="true"></div>
        <div class="event-photo-wrap">
          <img src="${ev.photo}" alt="${ev.title}" class="event-photo" loading="lazy" />
          ${ev.isSample ? '<span class="sample-badge">SAMPLE</span>' : ''}
        </div>
        <div class="event-body">
          <span class="event-date">${ev.date}</span>
          <h3 class="event-title">${ev.title}</h3>
          <p class="event-summary">${ev.summary}</p>
        </div>
      </article>
    `
    )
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

      <!-- 2. MEET OUR FACULTY (Off-white #F4F2EE) -->
      <section id="faculty-section" class="section-block section-offwhite">
        <div class="container">
          <span class="section-eyebrow eyebrow-light">02 // MEET OUR FACULTY</span>
          <h2 class="section-heading heading-light">The mentors behind the machines.</h2>
          <div class="faculty-grid">${facultyCards}</div>
        </div>
      </section>

      <!-- 3. TEAM PREVIEW (Swappable 4-card stack) -->
      <section id="team-preview-section" class="section-block section-black">
        <div class="container team-split">
          <div class="team-copy">
            <span class="section-eyebrow">03 // TEAM</span>
            <h2 class="section-heading">The people who build.</h2>
            <p class="section-sub">
              Scroll, swipe, or step through the core roster and the development boards they program.
            </p>
            <div class="team-controls">
              <button type="button" id="team-prev-btn" class="btn-outline clickable">Prev</button>
              <button type="button" id="team-next-btn" class="btn-outline clickable">Next</button>
              <span class="team-counter" id="team-counter">01 / 04</span>
            </div>
            <a href="#/team" data-route="team" class="text-link clickable">View full Team page →</a>
          </div>
          <div class="team-stack-wrap" id="team-stack-wrap">${teamCards}</div>
        </div>
      </section>

      <!-- 4. ACHIEVEMENTS (Orange energy line + 00 counters) -->
      <section id="achievements-preview-section" class="section-block section-graphite">
        <div class="container">
          <div class="section-head-row">
            <div>
              <span class="section-eyebrow">04 // ACHIEVEMENTS</span>
              <h2 class="section-heading">Built, tested, proven.</h2>
            </div>
            <a href="#/achievements" data-route="achievements" class="text-link clickable">All achievements →</a>
          </div>
          <div class="ach-timeline" id="ach-timeline">
            <div class="ach-line-track" aria-hidden="true">
              <div class="ach-line-fill" id="ach-line-fill"></div>
            </div>
            <div class="ach-grid">${achievementCards}</div>
          </div>
        </div>
      </section>

      <!-- 5. DRONE LANDING (Cyan #35E0FF accent) -->
      <section id="drone-section" class="drone-section">
        <div class="drone-stage" id="drone-stage">
          <div class="drone-copy">
            <span class="section-eyebrow eyebrow-cyan">05 // AUTONOMOUS FLIGHT</span>
            <h2 class="section-heading">Precision Approach</h2>
            <p class="drone-status" id="drone-status">Cleared for landing.</p>
          </div>
          <div class="drone-visual">
            <img src="./assets/drone-flying.webp" alt="NEXUS Quadcopter hovering above landing pad" class="drone-bg-img" id="drone-flying-img" loading="lazy" />
            <img src="./assets/drone-landed.webp" alt="NEXUS Quadcopter landed on pad" class="drone-bg-img drone-landed-img" id="drone-landed-img" loading="lazy" />
            <img src="./assets/drone-cutout.webp" alt="" class="drone-actor" id="drone-actor" aria-hidden="true" />
          </div>
        </div>
      </section>

      <!-- 6. EVENTS CONCLUDED -->
      <section id="events-section" class="section-block section-panel">
        <div class="container">
          <span class="section-eyebrow">06 // EVENTS CONCLUDED</span>
          <h2 class="section-heading">Flight log.</h2>
          <div class="events-timeline" id="events-timeline">${eventRows}</div>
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

  // 3. Team: 4 stacked cards swap on scroll, swipe or button
  const stackCards = Array.from(document.querySelectorAll('.team-stack-card'));
  const counterEl = document.getElementById('team-counter');
  let activeTeamIdx = 0;

  function layoutTeamStack(index) {
    activeTeamIdx = (index + stackCards.length) % stackCards.length;
    if (counterEl) counterEl.textContent = `0${activeTeamIdx + 1} / 0${stackCards.length}`;
    stackCards.forEach((card, idx) => {
      const offset = (idx - activeTeamIdx + stackCards.length) % stackCards.length;
      const isFront = offset === 0;
      gsap.to(card, {
        y: offset * 14,
        scale: 1 - offset * 0.045,
        rotation: offset === 0 ? 0 : offset % 2 === 1 ? -2 : 2,
        opacity: offset > 2 ? 0 : 1 - offset * 0.18,
        zIndex: stackCards.length - offset,
        duration: prefersReduced ? 0 : 0.45,
        ease: 'power2.out'
      });
      card.style.pointerEvents = isFront ? 'auto' : 'none';
    });
  }
  layoutTeamStack(0);

  document.getElementById('team-next-btn')?.addEventListener('click', () => layoutTeamStack(activeTeamIdx + 1));
  document.getElementById('team-prev-btn')?.addEventListener('click', () => layoutTeamStack(activeTeamIdx - 1));

  const stackWrap = document.getElementById('team-stack-wrap');
  if (stackWrap) {
    let touchStartX = 0;
    stackWrap.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
    }, { passive: true });
    stackWrap.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) layoutTeamStack(activeTeamIdx + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }

  if (!prefersReduced && !isPhone) {
    const teamST = ScrollTrigger.create({
      trigger: '#team-preview-section',
      start: 'top 35%',
      end: 'bottom 45%',
      onUpdate: (self) => {
        const idx = Math.min(stackCards.length - 1, Math.floor(self.progress * stackCards.length));
        if (idx !== activeTeamIdx) layoutTeamStack(idx);
      }
    });
    cleanups.push(() => teamST.kill());
  }

  // 4. Achievements: orange energy line + alternating cards + counters
  const achLineFill = document.getElementById('ach-line-fill');
  const achCards = gsap.utils.toArray('.ach-card');
  if (!prefersReduced) {
    if (achLineFill) {
      const lineTw = gsap.to(achLineFill, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: '#ach-timeline',
          start: 'top 75%',
          end: 'bottom 70%',
          scrub: true
        }
      });
      cleanups.push(() => lineTw.scrollTrigger?.kill());
    }
    achCards.forEach((card) => {
      const fromX = card.classList.contains('is-left') ? -32 : 32;
      gsap.set(card, { opacity: 0, x: fromX });
      const tw = gsap.to(card, {
        opacity: 1,
        x: 0,
        duration: 0.7,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: card,
          start: 'top 82%',
          toggleActions: 'play none none reverse'
        }
      });
      cleanups.push(() => tw.scrollTrigger?.kill());
    });
  }

  // 5. Drone Landing
  const droneActor = document.getElementById('drone-actor');
  const droneLanded = document.getElementById('drone-landed-img');
  const droneStatus = document.getElementById('drone-status');
  if (prefersReduced) {
    gsap.set(droneActor, { opacity: 0 });
    gsap.set(droneLanded, { opacity: 1 });
    gsap.set(droneStatus, { opacity: 1, y: 0 });
  } else {
    gsap.set(droneActor, { xPercent: -35, yPercent: -55, rotation: -8, scale: 0.85, opacity: 0 });
    gsap.set(droneLanded, { opacity: 0 });
    gsap.set(droneStatus, { opacity: 0, y: 12 });

    const droneTl = gsap.timeline({
      scrollTrigger: {
        trigger: '#drone-section',
        start: 'top top',
        end: isPhone ? '+=130%' : '+=180%',
        pin: true,
        scrub: 1,
        anticipatePin: 1
      }
    });
    droneTl
      .to(droneActor, { opacity: 1, xPercent: 0, yPercent: -22, rotation: 0, scale: 0.96, duration: 0.35, ease: 'power2.out' })
      .to(droneActor, { yPercent: -4, scale: 1, duration: 0.3, ease: 'power2.inOut' })
      .to(droneLanded, { opacity: 1, duration: 0.2 }, '-=0.1')
      .to(droneActor, { opacity: 0, duration: 0.15 }, '<')
      .to(droneStatus, { opacity: 1, y: 0, duration: 0.2, ease: 'power3.out' });
    cleanups.push(() => droneTl.scrollTrigger?.kill());
  }

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
