import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { soundEngine } from '../audio/soundEngine.js';
import '../styles/film.css';

const chapters = ['Studio', 'Assembly', 'Binding'];
export const filmMarkup = `
<section id="intro-section" aria-label="NEXUS radio-controlled race car">
  <div class="film">
    <div class="film-top"><div><img src="./nexus-logo.svg" alt=""> Robotics &amp; Automation Club</div><button id="skip-intro-btn">Skip intro ↗</button></div>
    <div class="film-title"><h1>NEXUS</h1></div>
    <div class="film-car"><img src="./assets/car-drive.png" alt="Black, white and orange open-wheel RC car, number 12"></div>
    <canvas class="film-render" aria-hidden="true"></canvas>
    <img class="film-still" alt="" hidden>
    <div class="film-caption"><small></small><h2></h2><p></p><div class="film-link"><i></i></div></div>
    <div class="film-tag">Assemble. Activate. Launch.</div>
    <nav class="film-rail" aria-label="Intro chapters">${chapters.map((name, i) => `<button type="button"><span>0${i + 1}</span> ${name}</button>`).join('')}<div class="film-progress"></div></nav>
    <button class="film-next" aria-label="Next scene">↓</button>
  </div>
</section>`;

export function initIntro(assets, ui, lenis) {
  const section = document.querySelector('#intro-section'),
    el = (s) => section.querySelector(s);
  const film = el('.film'),
    canvas = el('canvas'),
    still = el('.film-still');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const buttons = [...section.querySelectorAll('nav button')];
  const target = document.getElementById('main-content');
  let studio,
    trigger,
    chapter = -1,
    previous = 0,
    last = -1;
  try {
    studio = assets.mount?.(canvas);
  } catch {
    studio = null;
  }
  function draw(p, force = false) {
    const current = p < 0.16 ? 0 : p < 0.755 ? 1 : 2;
    const bound = p >= 0.927;
    if (current !== chapter || force) {
      chapter = current;
      film.dataset.chapter = current;
      buttons.forEach((b, i) => b.setAttribute('aria-current', i === current ? 'step' : 'false'));
      if (!studio && current)
        still.src = current === 1 ? './frames/assembly/frame_001.webp' : './assets/transmitter.webp';
      still.hidden = !!studio || !current;
    }
    const row =
      p < 0.47
        ? [
            '01 / Mechanical assembly',
            'Inside the build.',
            'The wings, suspension and wheels come away to expose the chassis.',
          ]
        : p < 0.62
          ? [
              '02 / Electronics',
              'Power & control.',
              'The battery powers the speed controller. The receiver tells it how fast to drive the brushless motor.',
            ]
          : p < 0.755
            ? ['03 / Bodywork', 'Ready to roll.', 'The shell closes over the battery, wiring and receiver.']
            : [
                '2.4 GHz / Radio link',
                bound ? 'Bound.' : 'Binding…',
                bound
                  ? 'The receiver is paired. The car is ready for control.'
                  : 'The transmitter and receiver pair before the first drive.',
              ];
    if (last !== row[1]) {
      el('small').textContent = row[0];
      el('h2').textContent = row[1];
      el('p').textContent = row[2];
      last = row[1];
    }
    if (previous < 0.755 && p >= 0.755) soundEngine.playBindBeep();
    if (previous < 0.927 && bound) soundEngine.playBoundTone();
    if (previous < 0.62 && p >= 0.62) soundEngine.playClick();
    previous = p;
    film.style.setProperty('--travel', p);
    film.style.setProperty('--bind', Math.min(1, Math.max(0, (p - 0.755) / 0.172)));
    film.style.setProperty('--push', 1 + Math.min(0.08, p * 0.5));
    // Fade through the studio backdrop at the switch between the photograph and the CAD view.
    const blend = studio ? Math.max(0, Math.min(1, (p - 0.06) / 0.035)) : 0;
    el('.film-car').style.opacity = Math.max(0, 1 - blend * 1.8);
    el('.film-title').style.opacity = 1 - blend;
    el('.film-tag').style.opacity = 1 - blend;
    canvas.style.visibility = studio && blend > 0 ? 'visible' : 'hidden';
    canvas.style.opacity = Math.max(0, blend * 1.8 - 0.8) * Math.min(1, Math.abs(p - 0.755) / 0.012);
    if (studio && blend > 0) studio.draw(p);
    if (!reduced) ui.setNavbarVisible(p >= 0.999);
  }
  function go(n) {
    if (n === 3) {
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
      if (lenis) lenis.scrollTo(target, { duration: 0.85 });
      else target.scrollIntoView();
    } else if (trigger) {
      const dest = trigger.start + (trigger.end - trigger.start) * [0, 0.404, 0.93][n];
      if (lenis) lenis.scrollTo(dest, { duration: 0.8 });
      else window.scrollTo(0, dest);
    } else draw([0, 0.41, 0.94][n]);
  }
  buttons.forEach((b, i) => (b.onclick = () => go(i)));
  el('#skip-intro-btn').onclick = () => go(3);
  el('.film-next').onclick = () => go(chapter + 1);
  function fallback(e) {
    e.preventDefault();
    studio?.dispose();
    studio = null;
    canvas.hidden = true;
    draw(previous, true);
  }
  canvas.addEventListener('webglcontextlost', fallback);
  draw(0);
  if (!reduced)
    trigger = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: '+=440%',
      pin: true,
      onUpdate: (self) => draw(self.progress),
      onRefresh: (self) => draw(self.progress, true),
    });
  else ui.setNavbarVisible(false);
  const show = () => ui.setNavbarVisible(section.getBoundingClientRect().bottom < innerHeight * 0.3);
  if (reduced) window.addEventListener('scroll', show);
  return () => {
    window.removeEventListener('scroll', show);
    canvas.removeEventListener('webglcontextlost', fallback);
    trigger?.kill();
    studio?.dispose();
  };
}
