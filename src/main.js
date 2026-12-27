import './styles/main.css';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initGlobalUI } from './ui/globalUI.js';
import { renderHomeMarkup, initHomePage } from './pages/homePage.js';
import { renderSubPageMarkup, initSubPage } from './pages/subPages.js';

gsap.registerPlugin(ScrollTrigger);

const VALID_ROUTES = ['home', 'team', 'achievements', 'gallery', 'contact'];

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

  const initialRoute = getRouteFromHash();
  const introAlreadySeen = sessionStorage.getItem('nexus_intro_seen') === '1';
  const shouldPlayIntroOnFirstLoad = initialRoute === 'home' && !introAlreadySeen && !prefersReduced;

  let introAssets = null;
  if (shouldPlayIntroOnFirstLoad) {
    const isPhone = window.innerWidth < 768;
    const step = isPhone ? 2 : 1;
    const assemblyUrls = [];
    for (let i = 1; i <= 96; i += step) {
      assemblyUrls.push(`./frames/assembly/frame_${String(i).padStart(3, '0')}.webp`);
    }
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
    sessionStorage.setItem('nexus_intro_seen', '1');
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
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }

  let currentCleanup = null;
  let currentRoute = null;

  const globalUI = initGlobalUI(lenis, (targetRoute) => {
    if (targetRoute === currentRoute) return;
    window.location.hash = `#/${targetRoute}`;
  });

  // Footer orange top line & gentle hovering drone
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

  function mountRoute(route, isInitial = false) {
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

      const showIntro = isInitial && shouldPlayIntroOnFirstLoad && route === 'home';
      if (route === 'home') {
        viewport.innerHTML = renderHomeMarkup(showIntro);
        currentCleanup = initHomePage(introAssets, globalUI, lenis, (r) => {
          window.location.hash = `#/${r}`;
        }, showIntro);
      } else {
        viewport.innerHTML = renderSubPageMarkup(route);
        globalUI.setNavbarVisible(true);
        currentCleanup = initSubPage(route);
      }

      window.scrollTo(0, 0);
      if (lenis) lenis.scrollTo(0, { immediate: true });
      ScrollTrigger.refresh();
      globalUI.refreshCharge();

      if (!prefersReduced && !isInitial) {
        gsap.fromTo(viewport, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' });
      }
    };

    if (!isInitial && !prefersReduced) {
      gsap.to(viewport, { opacity: 0, duration: 0.2, ease: 'power1.out', onComplete: swap });
    } else {
      swap();
    }
  }

  mountRoute(initialRoute, true);

  window.addEventListener('hashchange', () => {
    const next = getRouteFromHash();
    if (next !== currentRoute) mountRoute(next, false);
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
