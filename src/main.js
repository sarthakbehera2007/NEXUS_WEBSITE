import './styles/main.css';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initGlobalUI } from './ui/globalUI.js';
import { initStudioStage } from './three/studioStage.js';
import { initScenes1to4 } from './scenes/scenes1to4.js';

gsap.registerPlugin(ScrollTrigger);

const loaderEl = document.getElementById('loader');
const loaderPercentEl = document.getElementById('loader-percent');
const loaderBarEl = document.getElementById('loader-bar-fill');
const loaderStatusEl = document.getElementById('loader-status');

function setLoaderProgress(pct, status) {
  if (loaderPercentEl) loaderPercentEl.textContent = `${pct}%`;
  if (loaderBarEl) loaderBarEl.style.width = `${pct}%`;
  if (loaderStatusEl && status) loaderStatusEl.textContent = status;
}

async function bootstrap() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Initialize Lenis smooth scroll
  const lenis = prefersReduced
    ? null
    : new Lenis({
        duration: 1.15,
        smoothWheel: true,
        touchMultiplier: 1.3
      });

  if (lenis) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }

  initGlobalUI(lenis);

  try {
    const stage = await initStudioStage((pct, label) => {
      setLoaderProgress(pct, label);
    });

    setLoaderProgress(100, 'Studio Ready');
    initScenes1to4(stage);
    ScrollTrigger.refresh();

    setTimeout(() => {
      loaderEl?.classList.add('is-hidden');
    }, 350);
  } catch (err) {
    console.error('Studio initialization failed:', err);
    setLoaderProgress(100, 'Fallback Mode Active');
    setTimeout(() => {
      loaderEl?.classList.add('is-hidden');
    }, 500);
  }
}

bootstrap();
