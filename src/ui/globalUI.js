import { nexusData } from '../data/data.js';

/**
 * Global LiPo Battery Navbar (terminal on right, 5 cells, red/amber/green fill,
 * charging pulse while scrolling, shrink/hide on scroll, phone tap menu),
 * Desktop Metal Gear Cursor, and Footer wiring.
 */
export function initGlobalUI(lenis, onNavigate) {
  const navbarShell = document.getElementById('navbar-shell');
  const cellsContainer = document.getElementById('lipo-cells');
  const chargeFill = document.getElementById('lipo-charge-fill');
  const chargePulse = document.getElementById('lipo-charge-pulse');
  const voltageEl = document.getElementById('lipo-voltage');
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

  nexusData.navCells.forEach((cell) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = `#/${cell.route}`;
    a.dataset.route = cell.route;
    a.className = 'lipo-cell-link clickable';
    a.textContent = cell.label;
    a.addEventListener('click', (e) => {
      e.preventDefault();
      onNavigate(cell.route);
    });
    li.appendChild(a);
    cellsContainer.appendChild(li);
    cellLinks.push({ route: cell.route, el: a });

    const mLi = document.createElement('li');
    const mA = document.createElement('a');
    mA.href = `#/${cell.route}`;
    mA.dataset.route = cell.route;
    mA.className = 'mobile-menu-link';
    mA.textContent = cell.label;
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

  function updateBatteryOnScroll() {
    const currentY = window.scrollY;
    const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, currentY / docHeight));
    const pct = Math.round(progress * 100);

    chargeFill.style.transform = `scaleX(${progress})`;
    if (voltageEl) voltageEl.textContent = `${pct}%`;
    if (voltageMobileEl) voltageMobileEl.textContent = `${pct}%`;

    // Red 0-33%, Amber 34-66%, Green 67-100%
    const color = pct <= 33 ? '#E5484D' : pct <= 66 ? '#F5A524' : '#30A46C';
    document.documentElement.style.setProperty('--charge-color', color);

    // Charging pulse while scrolling
    if (chargePulse) {
      chargePulse.classList.add('is-pulsing');
      clearTimeout(pulseTimeout);
      pulseTimeout = setTimeout(() => chargePulse.classList.remove('is-pulsing'), 320);
    }

    // Shrink after scrolling, hide on fast scroll down, return on scroll up
    if (navbarShell && !introMode) {
      navbarShell.classList.toggle('is-compact', currentY > 120);
      const delta = currentY - lastScrollY;
      if (currentY > 200) {
        if (delta > 18) navbarShell.classList.add('is-hidden-nav');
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
