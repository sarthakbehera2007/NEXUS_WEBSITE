import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { nexusData } from '../data/data.js';
import { eventsData } from '../data/eventsData.js';
import { mountSpiralCalendar } from '../ui/spiralCalendar.js';

gsap.registerPlugin(Flip, ScrollTrigger);

/**
 * Shared 4:5 portrait 3D flip cards (4 desktop / 2 tablet / 1 phone).
 * Front: development board image + board name only.
 * Back: member photo, name, role, LinkedIn button.
 */
export function renderTeamFlipCards() {
  return nexusData.team
    .map(
      (m) => `
      <article class="team-flip-card ${m.isPresident ? 'is-president' : ''}" tabindex="0" aria-label="${m.name} — ${m.board}. Activate to flip.">
        <div class="team-flip-inner">
          <!-- FRONT: Development board image & board name only -->
          <div class="team-flip-face team-flip-front">
            <img src="${m.boardPhoto}" alt="${m.board} development board" class="flip-board-img" loading="lazy" />
            <div class="flip-front-footer">
              <span class="flip-board-name">${m.board}</span>
              ${m.isSample ? '<span class="sample-badge">SAMPLE</span>' : ''}
            </div>
          </div>

          <!-- BACK: Member photo, name, role, LinkedIn -->
          <div class="team-flip-face team-flip-back">
            <div class="flip-member-photo-wrap">
              <img src="${m.photo}" alt="${m.name}" class="flip-member-img" loading="lazy" />
              ${m.isSample ? '<span class="sample-badge">SAMPLE</span>' : ''}
            </div>
            <div class="flip-member-info">
              <h3 class="flip-member-name">${m.name}</h3>
              <p class="flip-member-role">${m.role}</p>
              <a href="${m.linkedin}" class="btn-outline flip-linkedin-btn clickable" aria-label="LinkedIn for ${m.name}">
                LinkedIn
              </a>
            </div>
          </div>
        </div>
      </article>
    `
    )
    .join('');
}

/**
 * Wires tap-to-flip (phone/touch) and subtle 3D cursor tilt (desktop fine-pointer).
 */
export function initTeamFlipInteractions() {
  const cards = document.querySelectorAll('.team-flip-card');
  const isFine = window.matchMedia('(pointer: fine)').matches;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  cards.forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      card.classList.toggle('is-flipped');
    });

    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        if (e.target.closest('a')) return;
        e.preventDefault();
        card.classList.toggle('is-flipped');
      }
    });

    if (isFine && !prefersReduced) {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--tilt-x', `${(-ny * 6).toFixed(2)}deg`);
        card.style.setProperty('--tilt-y', `${(nx * 6).toFixed(2)}deg`);
      });
      card.addEventListener('mouseleave', () => {
        card.style.setProperty('--tilt-x', '0deg');
        card.style.setProperty('--tilt-y', '0deg');
      });
    }
  });
}

export function renderSubPageMarkup(route) {
  if (route === 'events') {
    const cards = eventsData.events
      .map(
        (ev, idx) => `
        <article class="events-feed-card" data-event-idx="${idx}">
          <div class="events-feed-media">
            <img src="${ev.image}" alt="${ev.title}" loading="lazy" />
            <span class="event-cat-badge">${ev.category}</span>
          </div>
          <div class="events-feed-body">
            <div class="events-feed-meta">
              <span>${ev.displayDate}</span>
              <span>${ev.time}</span>
              <span class="events-feed-venue">${ev.venue}</span>
              ${ev.isSample ? '<span class="sample-badge">SAMPLE</span>' : ''}
            </div>
            <h2 class="events-feed-title">${ev.title}</h2>
            <p class="muted-copy">${ev.summary}</p>
          </div>
        </article>
      `
      )
      .join('');

    return `
      <section class="events-page-hero">
        <div class="events-page-shell">
          <a href="#/home" data-route="home" class="btn-outline back-btn clickable">← Back to Home</a>
          <span class="section-eyebrow eyebrow-cyan">EVENTS // COMPLETE SCHEDULE</span>
          <h1 class="subpage-title">All NEXUS Events</h1>
          <p class="subpage-sub">
            Technology, Cultural, and Robotics sessions in one continuous vertical feed. Edit
            <code>src/data/eventsData.js</code> to update or add events anytime.
          </p>
          <div class="events-feed-list" id="events-feed-list">${cards}</div>
        </div>
      </section>
    `;
  }

  if (route === 'team') {
    return `
      <section class="subpage-hero section-black">
        <div class="container">
          <span class="section-eyebrow">TEAM // ROSTER</span>
          <h1 class="subpage-title">The people who build.</h1>
          <p class="subpage-sub">Hover, focus, or tap any development board card to reveal its engineer.</p>
          <div class="team-flip-grid">${renderTeamFlipCards()}</div>
        </div>
      </section>
    `;
  }

  if (route === 'achievements') {
    const items = nexusData.achievements
      .map(
        (a, i) => `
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
              <span class="ms-ach-position">${a.position || `0${i + 1}`}</span>
              <span class="ms-ach-year">${a.year || '2026'}</span>
            </div>
            <h3 class="ms-ach-title">${a.eventName || a.title}</h3>
            <p class="ms-ach-detail">${a.detail}</p>
          </div>
        </article>
      `
      )
      .join('');

    return `
      <section class="ms-section ms-subpage-top">
        <div class="ms-container">
          <span class="ms-eyebrow">ACHIEVEMENTS // MILESTONES</span>
          <h1 class="ms-heading">Built, tested, proven.</h1>
          <p class="ms-subcopy">Verified competition records and engineering milestones.</p>
          <div class="ms-ach-grid">${items}</div>
        </div>
      </section>
    `;
  }

  if (route === 'gallery') {
    const items = nexusData.gallery
      .map(
        (g) => `
        <figure class="masonry-item ${g.tall ? 'is-tall' : ''} clickable" tabindex="0" data-gallery-id="${g.id}">
          <img src="${g.src}" alt="${g.title}" class="masonry-img" loading="lazy" />
          <figcaption class="masonry-cap">
            <span>${g.title}</span>
            ${g.isSample ? '<span class="sample-badge">SAMPLE</span>' : ''}
          </figcaption>
        </figure>
      `
      )
      .join('');

    return `
      <section class="subpage-hero section-black">
        <div class="container">
          <span class="section-eyebrow">GALLERY // WORKSHOP</span>
          <h1 class="subpage-title">Inside the workshop.</h1>
          <p class="subpage-sub">Click any frame to inspect. Press Escape to close.</p>
          <div class="masonry-grid" id="masonry-grid">${items}</div>
        </div>
      </section>
    `;
  }

  return `
    <section class="subpage-hero section-black">
      <div class="container contact-grid">
        <div>
          <span class="section-eyebrow">CONTACT // CONNECT</span>
          <h1 class="subpage-title">Your first robot starts here.</h1>
          <p class="subpage-sub">Reach the NEXUS lab team or drop by during build hours.</p>
          <div class="contact-details">
            <div><span class="detail-label">COLLEGE</span><p>${nexusData.club.college}</p></div>
            <div><span class="detail-label">LAB ADDRESS</span><p>${nexusData.club.address}</p></div>
            <div><span class="detail-label">EMAIL</span><p>${nexusData.club.email}</p></div>
          </div>
        </div>

        <form class="contact-form" id="contact-form" novalidate>
          <div class="form-banner">NOT CONNECTED YET — DEMO FORM</div>
          <label class="form-field">
            <span>NAME</span>
            <input type="text" name="name" placeholder="Your name" disabled />
          </label>
          <label class="form-field">
            <span>EMAIL</span>
            <input type="email" name="email" placeholder="you@college.edu" disabled />
          </label>
          <label class="form-field">
            <span>INTEREST</span>
            <input type="text" name="interest" placeholder="Drones / RC / Embedded / CAD" disabled />
          </label>
          <button type="button" class="btn-primary" disabled>Form Not Connected Yet</button>
        </form>
      </div>
    </section>
  `;
}

export function initSubPage(route) {
  document.querySelectorAll('#app-viewport [data-route]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      window.location.hash = `#/${el.dataset.route}`;
    });
  });

  if (route === 'events') {
    const spiralCal = mountSpiralCalendar({ mode: 'events' });
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const feedCards = gsap.utils.toArray('.events-feed-card');
    const stCleanups = [];
    if (!prefersReduced && feedCards.length) {
      feedCards.forEach((card) => {
        gsap.set(card, { opacity: 0, y: 22 });
        const tw = gsap.to(card, {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: card,
            start: 'top 88%',
            toggleActions: 'play none none reverse'
          }
        });
        stCleanups.push(() => tw.scrollTrigger?.kill());
      });
    }
    return () => {
      stCleanups.forEach((fn) => fn());
      spiralCal.destroy();
    };
  }

  if (route === 'team') {
    initTeamFlipInteractions();
    return () => {};
  }

  if (route !== 'gallery') return () => {};

  const lightbox = document.getElementById('lightbox');
  const stage = document.getElementById('lightbox-stage');
  const closeBtn = document.getElementById('lightbox-close');
  const items = document.querySelectorAll('.masonry-item');

  function closeLightbox() {
    if (!lightbox.classList.contains('is-open')) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    stage.innerHTML = '';
  }

  function openLightbox(item) {
    const img = item.querySelector('.masonry-img');
    if (!img) return;
    stage.innerHTML = '';
    const clone = document.createElement('img');
    clone.src = img.src;
    clone.alt = img.alt;
    clone.className = 'lightbox-img';
    stage.appendChild(clone);

    const state = Flip.getState(img);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    Flip.from(state, {
      targets: clone,
      duration: 0.45,
      ease: 'power3.out',
      scale: true
    });
  }

  items.forEach((item) => {
    item.addEventListener('click', () => openLightbox(item));
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(item);
      }
    });
  });

  const onKey = (e) => {
    if (e.key === 'Escape') closeLightbox();
  };
  closeBtn?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  window.addEventListener('keydown', onKey);

  return () => {
    window.removeEventListener('keydown', onKey);
    closeLightbox();
  };
}
