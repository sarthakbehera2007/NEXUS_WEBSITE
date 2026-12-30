import './styles/main.css';
import './styles/eventsAddon.css';
import './styles/industrial.css';
import './styles/mobileOptimize.css';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initGlobalUI } from './ui/globalUI.js';
import { initFooterDebris } from './ui/footerDebris.js';
import { renderHomeMarkup, initHomePage } from './pages/homePage.js';
import { renderSubPageMarkup, initSubPage } from './pages/subPages.js';

gsap.registerPlugin(ScrollTrigger);

// Manual scroll restoration on reload so page always starts at Scene 1
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}
ScrollTrigger.clearScrollMemory('manual');
sessionStorage.removeItem('nexus_intro_seen');
window.addEventListener('beforeunload', () => window.scrollTo(0, 0));

const VALID_ROUTES = ['home', 'team', 'achievements', 'gallery', 'events', 'contact'];

function getRouteFromHash() {
  const raw = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  return VALID_ROUTES.includes(raw) ? raw : 'home';
}

function preloadAll(urls, onProgress) {
  let loaded = 0;
  const total = urls.length;
  const images = new Array(total);
  if (total === 0) {
    onProgress(1);
    return Promise.resolve([]);
  }
  return Promise.all(
    urls.map(
      (url, idx) =>
        new Promise((resolve) => {
          const img = new Image();
          const done = () => {
            loaded += 1;
            onProgress(loaded / total);
            resolve();
          };
          img.onload = () => {
            images[idx] = img;
            done();
          };
          img.onerror = done;
          img.src = url;
        })
    )
  ).then(() => images);
}

async function bootstrap() {
  const loaderEl = document.getElementById('loader');
  const loaderFill = document.getElementById('loader-bar-fill');
  const loaderPct = document.getElementById('loader-percent');
  const viewport = document.getElementById('app-viewport');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scroll to 0 before ScrollTrigger is created
  window.scrollTo(0, 0);

  const initialRoute = getRouteFromHash();
  if (initialRoute === 'home' && window.location.hash) {
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }

  let introAssets = null;
  let introPlayedOnThisLoad = false;

  async function ensureIntroAssets() {
    if (introAssets) return introAssets;
    const isPhone = window.innerWidth < 768;
    const step = isPhone ? 2 : 1;
    const assemblyUrls = [];
    for (let i = 1; i <= 96; i += step) {
      assemblyUrls.push(`./frames/assembly/frame_${String(i).padStart(3, '0')}.webp`);
    }
    // Include the exact final assembly frame on phones for the launch handoff.
    if (step === 2) assemblyUrls.push('./frames/assembly/frame_096.webp');
    const allLoaded = await preloadAll(
      [...assemblyUrls, './assets/transmitter.webp', './assets/car-drive.png'],
      (ratio) => {
        const pct = Math.round(ratio * 100);
        if (loaderFill) loaderFill.style.transform = `scaleX(${ratio})`;
        if (loaderPct) loaderPct.textContent = `${pct}%`;
      }
    );
    introAssets = {
      assemblyFrames: allLoaded.slice(0, assemblyUrls.length)
    };
    return introAssets;
  }

  if (initialRoute === 'home' && !prefersReduced) {
    await ensureIntroAssets();
  } else {
    if (loaderFill) loaderFill.style.transform = 'scaleX(1)';
    if (loaderPct) loaderPct.textContent = '100%';
  }

  const lenis = prefersReduced
    ? null
    : new Lenis({
      lerp: 0.08,
      smoothWheel: true
    });

  if (lenis) {
    lenis.scrollTo(0, { immediate: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }

  let currentCleanup = null;
  let currentRoute = null;

  function scrollToSelector(selector) {
    const target = document.querySelector(selector);
    if (!target) return;
    if (lenis) {
      lenis.resize();
      lenis.scrollTo(target, { duration: 1.15, offset: -64 });
    } else {
      target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
    }
  }

  const globalUI = initGlobalUI(lenis, (targetRoute, scrollTarget = null) => {
    if (targetRoute === currentRoute) {
      if (scrollTarget) scrollToSelector(scrollTarget);
      return;
    }
    if (targetRoute === 'home') {
      history.pushState(null, '', window.location.pathname + window.location.search);
      mountRoute('home', false, false, scrollTarget);
    } else {
      window.location.hash = `#/${targetRoute}`;
    }
  });

  // Clicking the footer logo replays the intro from Scene 1
  document.getElementById('footer-logo-link')?.addEventListener('click', async (e) => {
    e.preventDefault();
    history.pushState(null, '', window.location.pathname + window.location.search);
    if (!prefersReduced) await ensureIntroAssets();
    mountRoute('home', false, !prefersReduced);
  });

  // Footer orange top line, floating mechanical/electronic debris & gentle hovering drone
  initFooterDebris(lenis);
  const footerLine = document.getElementById('footer-top-line');
  const footerDrone = document.getElementById('footer-drone');
  if (!prefersReduced) {
    if (footerLine) {
      gsap.to(footerLine, {
        scaleX: 1,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '#site-footer',
          start: 'top 88%',
          toggleActions: 'play none none reverse'
        }
      });
    }
    if (footerDrone) {
      gsap.to(footerDrone, {
        y: -10,
        duration: 2.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });
    }
  } else if (footerLine) {
    gsap.set(footerLine, { scaleX: 1 });
  }

  function mountRoute(route, isInitial = false, playIntro = false, scrollTarget = null) {
    currentRoute = route;
    globalUI.setActiveRoute(route);

    const swap = () => {
      if (currentCleanup) {
        currentCleanup();
        currentCleanup = null;
      }
      ScrollTrigger.getAll().forEach((st) => {
        if (st.trigger !== document.getElementById('site-footer')) st.kill();
      });

      window.scrollTo(0, 0);
      if (lenis) lenis.scrollTo(0, { immediate: true });

      const showIntro = playIntro && route === 'home' && !prefersReduced;
      if (showIntro) introPlayedOnThisLoad = true;

      if (route === 'home') {
        viewport.innerHTML = renderHomeMarkup(showIntro);
        currentCleanup = initHomePage(
          introAssets,
          globalUI,
          lenis,
          (r) => {
            if (r === 'home') {
              history.pushState(null, '', window.location.pathname + window.location.search);
              mountRoute('home', false, false);
            } else {
              window.location.hash = `#/${r}`;
            }
          },
          showIntro
        );
      } else {
        viewport.innerHTML = renderSubPageMarkup(route);
        globalUI.setNavbarVisible(true);
        currentCleanup = initSubPage(route);
      }

      ScrollTrigger.refresh();
      if (lenis) lenis.resize();
      if (isInitial) {
        window.scrollTo(0, 0);
        if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
      }
      globalUI.refreshCharge();

      if (!prefersReduced && !isInitial) {
        gsap.fromTo(viewport, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' });
      }

      if (scrollTarget) {
        setTimeout(() => scrollToSelector(scrollTarget), 60);
      }
    };

    if (!isInitial && !prefersReduced) {
      gsap.to(viewport, { opacity: 0, duration: 0.2, ease: 'power1.out', onComplete: swap });
    } else {
      swap();
    }
  }

  mountRoute(initialRoute, true, initialRoute === 'home' && !prefersReduced);

  window.addEventListener('hashchange', () => {
    const next = getRouteFromHash();
    if (next !== currentRoute) {
      mountRoute(next, false, false);
    }
  });

  if (prefersReduced) {
    loaderEl.style.display = 'none';
  } else {
    gsap.to(loaderEl, {
      yPercent: -100,
      duration: 0.7,
      ease: 'power3.inOut',
      onComplete: () => {
        loaderEl.style.display = 'none';
      }
    });
  }
}

bootstrap();
