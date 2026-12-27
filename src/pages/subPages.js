import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { nexusData } from '../data/data.js';

gsap.registerPlugin(Flip);

export function renderSubPageMarkup(route) {
  if (route === 'team') {
    const cards = nexusData.team
      .map(
        (m) => `
        <article class="sub-card">
          <div class="sub-card-media">
            <img src="${m.photo}" alt="${m.name}" loading="lazy" />
            ${m.isSample ? '<span class="sample-badge">SAMPLE</span>' : ''}
          </div>
          <div class="sub-card-body">
            <div class="team-board-pill">${m.board}</div>
            <h3>${m.name}</h3>
            <p class="muted-copy">${m.role}</p>
            <img src="${m.boardPhoto}" alt="${m.board} board" class="sub-board-thumb" loading="lazy" />
            <a href="${m.linkedin}" class="btn-outline clickable">LinkedIn</a>
          </div>
        </article>
      `
      )
      .join('');

    return `
      <section class="subpage-hero section-black">
        <div class="container">
          <span class="section-eyebrow">TEAM // ROSTER</span>
          <h1 class="subpage-title">The people who build.</h1>
          <p class="subpage-sub">Core members and the microcontroller platforms they engineer.</p>
          <div class="sub-grid">${cards}</div>
        </div>
      </section>
    `;
  }

  if (route === 'achievements') {
    const items = nexusData.achievements
      .map(
        (a, i) => `
        <article class="ach-page-card">
          <div class="ach-card-head">
            ${a.isSample ? '<span class="sample-badge">SAMPLE</span>' : ''}
            <span class="ach-index">0${i + 1}</span>
          </div>
          <div class="ach-metric">${a.displayZero}</div>
          <h3>${a.title}</h3>
          <p class="muted-copy">${a.detail}</p>
        </article>
      `
      )
      .join('');

    return `
      <section class="subpage-hero section-black">
        <div class="container">
          <span class="section-eyebrow">ACHIEVEMENTS // MILESTONES</span>
          <h1 class="subpage-title">Built, tested, proven.</h1>
          <p class="subpage-sub">Verified competition records and build metrics.</p>
          <div class="ach-page-grid">${items}</div>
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

  // Contact page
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
  if (route !== 'gallery') return () => {};

  const lightbox = document.getElementById('lightbox');
  const stage = document.getElementById('lightbox-stage');
  const closeBtn = document.getElementById('lightbox-close');
  const items = document.querySelectorAll('.masonry-item');
  let activeClone = null;

  function closeLightbox() {
    if (!lightbox.classList.contains('is-open')) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    stage.innerHTML = '';
    activeClone = null;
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
    activeClone = clone;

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
