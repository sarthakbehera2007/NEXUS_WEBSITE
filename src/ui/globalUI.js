import { nexusData } from '../data/data.js';

/**
 * Global LiPo Battery Navbar (terminal on right, 5 cells, red/amber/green fill,
 * charging pulse while scrolling, shrink/hide on scroll, phone tap menu),
 * Desktop Metal Gear Cursor, and Footer wiring.
 */
export function initGlobalUI(lenis, onNavigate) {
  const navbarShell = document.getElementById('navbar-shell');
  const lipoBattery = document.getElementById('lipo-battery');
  const cellsContainer = document.getElementById('lipo-cells');
  const chargeFill = document.getElementById('lipo-charge-fill');
  const chargePulse = document.getElementById('lipo-charge-pulse');
  const voltageEl = document.getElementById('lipo-voltage');
  const voltsEl = document.getElementById('lipo-volts');
  const voltageMobileEl = document.getElementById('lipo-voltage-mobile');

  const mobileTrigger = document.getElementById('lipo-mobile-trigger');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileMenuList = document.getElementById('mobile-menu-list');
  const mobileMenuClose = document.getElementById('mobile-menu-close');

  // Populate desktop cells + phone menu + footer links
  cellsContainer.innerHTML = '';
  mobileMenuList.innerHTML = '';
  const cellLinks = [];
  const mobileLinks = [];

  nexusData.navCells.forEach((cell, idx) => {
    const li = document.createElement('li');
    li.className = 'lipo-cell-slot';
    const a = document.createElement('a');
    a.href = `#/${cell.route}`;
    a.dataset.route = cell.route;
    a.className = 'lipo-cell-link clickable';
    a.innerHTML = `<span class="lipo-cell-spark" aria-hidden="true"></span><span class="lipo-cell-text">${cell.label}</span>`;
    a.addEventListener('click', (e) => {
      e.preventDefault();
      onNavigate(cell.route);
    });
    li.appendChild(a);
    cellsContainer.appendChild(li);
    cellLinks.push({ route: cell.route, el: a });

    const mLi = document.createElement('li');
    mLi.className = 'mobile-menu-item';
    mLi.style.setProperty('--cell-delay', `${idx * 75}ms`);
    const mA = document.createElement('a');
    mA.href = `#/${cell.route}`;
    mA.dataset.route = cell.route;
    mA.className = 'mobile-menu-link';
    mA.innerHTML = `<span class="mobile-cell-fill" aria-hidden="true"></span><span class="mobile-cell-label">${cell.label}</span>`;
    mA.addEventListener('click', (e) => {
      e.preventDefault();
      closeMobileMenu();
      onNavigate(cell.route);
    });
    mLi.appendChild(mA);
    mobileMenuList.appendChild(mLi);
    mobileLinks.push({ route: cell.route, el: mA });
  });

  function openMobileMenu() {
    mobileMenu.classList.add('is-open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    mobileTrigger?.setAttribute('aria-expanded', 'true');
  }

  function closeMobileMenu() {
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    mobileTrigger?.setAttribute('aria-expanded', 'false');
  }

  mobileTrigger?.addEventListener('click', openMobileMenu);
  mobileMenuClose?.addEventListener('click', closeMobileMenu);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
      closeMobileMenu();
    }
  });

  // Footer population
  const footerQuick = document.getElementById('footer-quick-links');
  const footerSocial = document.getElementById('footer-social-links');
  if (footerQuick) {
    footerQuick.innerHTML = '';
    nexusData.navCells.forEach((cell) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = `#/${cell.route}`;
      a.className = 'clickable';
      a.textContent = cell.label;
      a.addEventListener('click', (e) => {
        e.preventDefault();
        onNavigate(cell.route);
      });
      li.appendChild(a);
      footerQuick.appendChild(li);
    });
  }
  if (footerSocial) {
    footerSocial.innerHTML = '';
    nexusData.club.socials.forEach((s) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = s.url;
      a.className = 'clickable';
      a.textContent = s.label;
      if (s.url.startsWith('http')) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      li.appendChild(a);
      footerSocial.appendChild(li);
    });
  }
  const emailEl = document.getElementById('footer-email');
  const addrEl = document.getElementById('footer-address');
  const colEl = document.getElementById('footer-college');
  if (emailEl) emailEl.textContent = nexusData.club.email;
  if (addrEl) addrEl.textContent = nexusData.club.address;
  if (colEl) colEl.textContent = nexusData.club.college;

  document.getElementById('footer-join-btn')?.addEventListener('click', (e) => {
    e.preventDefault();
    onNavigate('contact');
  });

  // Magnetic Join button on desktop
  const magBtn = document.getElementById('footer-join-btn');
  if (magBtn && window.matchMedia('(pointer: fine)').matches) {
    magBtn.addEventListener('mousemove', (e) => {
      const r = magBtn.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * 0.22;
      const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
      magBtn.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    });
    magBtn.addEventListener('mouseleave', () => {
      magBtn.style.transform = 'translate3d(0, 0, 0)';
    });
  }

  let lastScrollY = window.scrollY;
  let pulseTimeout = null;
  let introMode = false;

  function lerpColor(c1, c2, t) {
    const r = Math.round(c1[0] + (c2[0] - c1[0]) * t);
    const g = Math.round(c1[1] + (c2[1] - c1[1]) * t);
    const b = Math.round(c1[2] + (c2[2] - c1[2]) * t);
    return [r, g, b];
  }

  function updateBatteryOnScroll() {
    const currentY = window.scrollY;
    const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, currentY / docHeight));
    const pct = Math.round(progress * 100);
    const volts = (9.9 + progress * 2.7).toFixed(1);

    // Transform-only continuous liquid fill (no width animation)
    chargeFill.style.transform = `scaleX(${progress})`;
    if (voltageEl) voltageEl.textContent = pct >= 100 ? 'FULL' : `${pct}%`;
    if (voltsEl) voltsEl.textContent = `${volts}V`;
    if (voltageMobileEl) voltageMobileEl.textContent = pct >= 100 ? 'FULL' : `${pct}%`;

    // Smooth colour blending: Red (<34%) -> Amber (34-66%) -> Green (>66%)
    // Kept rich/dark enough so white labels always stay crisp and readable
    const RED = [155, 36, 40];
    const RED_EDGE = [235, 78, 84];
    const AMBER = [168, 102, 16];
    const AMBER_EDGE = [245, 165, 36];
    const GREEN = [28, 118, 72];
    const GREEN_EDGE = [48, 194, 122];

    let fillRGB, edgeRGB;
    if (progress <= 0.34) {
      const t = progress / 0.34;
      fillRGB = lerpColor(RED, AMBER, t * 0.35);
      edgeRGB = lerpColor(RED_EDGE, AMBER_EDGE, t * 0.35);
    } else if (progress <= 0.66) {
      const t = (progress - 0.34) / 0.32;
      fillRGB = lerpColor(AMBER, GREEN, t * 0.55);
      edgeRGB = lerpColor(AMBER_EDGE, GREEN_EDGE, t * 0.55);
    } else {
      const t = (progress - 0.66) / 0.34;
      fillRGB = lerpColor(lerpColor(AMBER, GREEN, 0.55), GREEN, t);
      edgeRGB = lerpColor(lerpColor(AMBER_EDGE, GREEN_EDGE, 0.55), GREEN_EDGE, t);
    }

    document.documentElement.style.setProperty('--charge-color', `rgb(${fillRGB.join(',')})`);
    document.documentElement.style.setProperty('--charge-edge', `rgb(${edgeRGB.join(',')})`);

    // 100% soft green glow
    lipoBattery?.classList.toggle('is-full', pct >= 100);

    // Charging pulse while scrolling
    if (chargePulse && currentY !== lastScrollY) {
      chargePulse.classList.add('is-pulsing');
      clearTimeout(pulseTimeout);
      pulseTimeout = setTimeout(() => chargePulse.classList.remove('is-pulsing'), 380);
    }

    // After 80px scroll: shrink from 56px to 46px; hide on fast scroll down, return on scroll up
    if (navbarShell && !introMode) {
      navbarShell.classList.toggle('is-compact', currentY > 80);
      const delta = currentY - lastScrollY;
      if (currentY > 180) {
        if (delta > 16) navbarShell.classList.add('is-hidden-nav');
        else if (delta < -6) navbarShell.classList.remove('is-hidden-nav');
      } else {
        navbarShell.classList.remove('is-hidden-nav');
      }
    }
    lastScrollY = currentY;
  }

  window.addEventListener('scroll', updateBatteryOnScroll, { passive: true });
  updateBatteryOnScroll();

  // Desktop Metal Gear Cursor
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cursorEl = document.getElementById('gear-cursor');

  if (isFinePointer && !prefersReduced && cursorEl) {
    document.body.classList.add('custom-cursor-active');
    let mouseX = -100;
    let mouseY = -100;
    let curX = -100;
    let curY = -100;
    let angle = 0;
    let scrollVelocity = 0;
    let visible = false;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visible) {
        visible = true;
        cursorEl.style.opacity = '1';
      }
      const hovering = Boolean(
        e.target && e.target.closest('a, button, .clickable, [role="button"]')
      );
      cursorEl.classList.toggle('is-hovering', hovering);
    });

    document.addEventListener('mouseleave', () => {
      visible = false;
      cursorEl.style.opacity = '0';
    });

    if (lenis) {
      lenis.on('scroll', ({ velocity }) => {
        scrollVelocity = Math.abs(velocity || 0);
      });
    }

    function tickCursor() {
      curX += (mouseX - curX) * 0.22;
      curY += (mouseY - curY) * 0.22;
      const speed = 0.55 + Math.min(scrollVelocity * 0.65, 14);
      angle = (angle + speed) % 360;
      scrollVelocity *= 0.9;
      cursorEl.style.transform = `translate3d(${curX - 15}px, ${curY - 15}px, 0) rotate(${angle}deg)`;
      requestAnimationFrame(tickCursor);
    }
    requestAnimationFrame(tickCursor);
  }

  return {
    setNavbarVisible(visible) {
      introMode = !visible;
      if (!navbarShell) return;
      navbarShell.classList.toggle('is-visible', visible);
      if (visible) navbarShell.classList.remove('is-hidden-nav');
    },
    setActiveRoute(route) {
      cellLinks.forEach((c) => c.el.classList.toggle('is-active', c.route === route));
      mobileLinks.forEach((m) => m.el.classList.toggle('is-active', m.route === route));
    },
    refreshCharge: updateBatteryOnScroll
  };
}
