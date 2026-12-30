import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { filmMarkup, initIntro } from './scenes/intro.js';
import { soundEngine } from './audio/soundEngine.js';
gsap.registerPlugin(ScrollTrigger);
const sound = document.querySelector('#sound');
function update() {
  sound.textContent = soundEngine.enabled ? 'Sound on' : 'Sound off';
  sound.setAttribute('aria-pressed', String(soundEngine.enabled));
}
sound.onclick = () => {
  soundEngine.setEnabled(!soundEngine.enabled);
  update();
};
update();
async function review() {
  const load = document.querySelector('#load');
  const poster = new Image();
  poster.src = './assets/car-drive.png';
  await poster.decode().catch(() => {});
  const progress = (n) => (load.textContent = 'NEXUS · ' + Math.round(n * 100) + '%');
  progress(0.25);
  let assets = {};
  if (
    !matchMedia('(prefers-reduced-motion: reduce)').matches &&
    document.createElement('canvas').getContext('webgl2')
  ) {
    try {
      assets = await (await import('./scenes/studio.js')).loadStudio(progress);
    } catch (error) {
      console.warn('Using photographic fallback', error);
    }
  }
  document.getElementById('review').innerHTML = filmMarkup;
  load.remove();
  initIntro(assets, { setNavbarVisible() {} }, null);
  ScrollTrigger.refresh();
}
review();
