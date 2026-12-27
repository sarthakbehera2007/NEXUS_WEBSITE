import { nexusData } from '../data/nexusData.js';

/**
 * Initializes the LiPo Battery Navbar and Rotating Metal Gear Cursor.
 */
export function initGlobalUI(lenis) {
  const cellsContainer = document.getElementById('lipo-cells');
  const chargeFill = document.getElementById('lipo-charge-fill');
  const voltageEl = document.getElementById('lipo-voltage');

  // Populate LiPo cells from central data file
  cellsContainer.innerHTML = '';
  const cellLinks = [];

  nexusData.navCells.forEach((cell) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = cell.target;
    a.className = 'lipo-cell-link clickable';
    a.textContent = cell.label;
    a.setAttribute('aria-label', `Jump to ${cell.label}`);

    a.addEventListener('click', (e) => {
      e.preventDefault();
      const targetEl = document.querySelector(cell.target);
      if (targetEl && lenis) {
        lenis.scrollTo(targetEl, { duration: 1.2 });
      } else if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth' });
      }
    });

    li.appendChild(a);
    cellsContainer.appendChild(li);
    cellLinks.push({ el: a, target: cell.target });
  });

  // Update LiPo charge fill & color (red -> amber -> green) with scroll
  function updateBatteryCharge() {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
    const pct = Math.round(progress * 100);

    chargeFill.style.width = `${pct}%`;
    voltageEl.textContent = `${pct}%`;

    // Interpolate color: 0% Red (#ff3b30) -> 50% Amber (#ffaa00) -> 100% Green (#00e676)
    let color;
    if (progress < 0.5) {
      const t = progress * 2;
      const r = Math.round(255);
      const g = Math.round(59 + (170 - 59) * t);
      const b = Math.round(48 * (1 - t));
      color = `rgb(${r}, ${g}, ${b})`;
    } else {
      const t = (progress - 0.5) * 2;
      const r = Math.round(255 * (1 - t));
      const g = Math.round(170 + (230 - 170) * t);
      const b = Math.round(118 * t);
      color = `rgb(${r}, ${g}, ${b})`;
    }
    document.documentElement.style.setProperty('--charge-color', color);

    // Highlight active cell based on scroll position
    let activeIdx = 0;
    cellLinks.forEach((item, idx) => {
      const el = document.querySelector(item.target);
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.45) {
          activeIdx = idx;
        }
      }
    });
    cellLinks.forEach((item, idx) => {
      item.el.classList.toggle('is-active', idx === activeIdx);
    });
  }

  window.addEventListener('scroll', updateBatteryCharge, { passive: true });
  updateBatteryCharge();

  // Metal Gear Cursor (Desktop fine pointer & non-reduced-motion only)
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
    let isVisible = false;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!isVisible) {
        isVisible = true;
        cursorEl.style.opacity = '1';
      }
      const target = e.target;
      const isClickable = Boolean(
        target && target.closest('a, button, .clickable, input, select, [role="button"]')
      );
      cursorEl.classList.toggle('is-hovering', isClickable);
    });

    document.addEventListener('mouseleave', () => {
      isVisible = false;
      cursorEl.style.opacity = '0';
    });

    if (lenis) {
      lenis.on('scroll', ({ velocity }) => {
        scrollVelocity = Math.abs(velocity || 0);
      });
    }

    function tickCursor() {
      curX += (mouseX - curX) * 0.24;
      curY += (mouseY - curY) * 0.24;

      // Base idle spin + fast spin proportional to scroll velocity
      const spinSpeed = 0.7 + Math.min(scrollVelocity * 0.65, 16);
      angle = (angle + spinSpeed) % 360;
      scrollVelocity *= 0.9;

      cursorEl.style.transform = `translate3d(${curX - 17}px, ${curY - 17}px, 0) rotate(${angle}deg)`;
      requestAnimationFrame(tickCursor);
    }

    requestAnimationFrame(tickCursor);
  }
}
