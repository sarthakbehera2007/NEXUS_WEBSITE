import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { SplitText } from 'gsap/SplitText';
import { nexusData } from '../data/nexusData.js';

gsap.registerPlugin(ScrollTrigger, Flip, MotionPathPlugin, SplitText);

/**
 * Initializes scroll-driven animations for Scenes 1-4:
 * 1. Assembly (Exploded F1 RC car snaps together + camera orbit + part callouts)
 * 2. Binding (Transmitter slides in, OLED screen & RX LED bind)
 * 3. Ignition (Headlights on, sticks move, wheels spin, car launches with light trails)
 * 4. Reveal (Trails draw NEXUS logo, SplitText letter-by-letter NEXUS + tagline)
 */
export function initScenes1to4(stage) {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { carRoot, txRoot, parts, txParts, studioRing, headlightBeam, trailLeft, trailRight, camera, updateTxScreen } = stage;

  // Setup Scene 1 HUD dots
  const dotsWrap = document.getElementById('callout-dots');
  const codeEl = document.getElementById('callout-code');
  const titleEl = document.getElementById('callout-title');
  const specEl = document.getElementById('callout-spec');
  const scrollCue = document.getElementById('scroll-cue');

  dotsWrap.innerHTML = '';
  const dotEls = nexusData.assemblyParts.map((_, i) => {
    const d = document.createElement('span');
    d.className = `callout-dot${i === 0 ? ' is-active' : ''}`;
    dotsWrap.appendChild(d);
    return d;
  });

  function setCallout(index) {
    const item = nexusData.assemblyParts[index];
    if (!item) return;
    codeEl.textContent = item.code;
    titleEl.textContent = item.title;
    specEl.textContent = item.spec;
    dotEls.forEach((d, idx) => d.classList.toggle('is-active', idx === index));
  }

  // Exploded initial offsets for Scene 1 Assembly
  const explodedOffsets = {
    chassis: { x: 0, y: 0.35, z: 0 },
    motor: { x: -1.1, y: 0.85, z: -0.6 },
    esc: { x: 1.05, y: 0.9, z: -0.3 },
    battery: { x: 0, y: 1.3, z: 0.1 },
    receiver: { x: -0.85, y: 1.1, z: 0.65 },
    wheels: { x: 0, y: 0.55, z: 0 },
    body_shell: { x: 0, y: 1.75, z: 0 }
  };

  // Store assembled (0,0,0) positions
  if (!prefersReduced) {
    Object.entries(explodedOffsets).forEach(([key, offset]) => {
      const obj = parts[key];
      if (obj) obj.position.set(offset.x, offset.y, offset.z);
    });
  }

  // ---------------------------------------------------------------------------
  // SCENE 1: ASSEMBLY
  // ---------------------------------------------------------------------------
  if (!prefersReduced) {
    const assemblyTl = gsap.timeline({
      scrollTrigger: {
        trigger: '#scene-assembly',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.8,
        onUpdate: (self) => {
          const p = self.progress;
          if (scrollCue) scrollCue.style.opacity = String(Math.max(0, 1 - p * 8));

          // Orbit camera smoothly around car during assembly
          const angle = 0.72 + p * Math.PI * 1.15;
          const radius = 3.7 - p * 0.4;
          camera.position.set(Math.sin(angle) * radius, 1.45 - p * 0.25, Math.cos(angle) * radius);
          camera.lookAt(0, 0.22, 0);

          const partIdx = Math.min(
            nexusData.assemblyParts.length - 1,
            Math.floor(p * nexusData.assemblyParts.length)
          );
          setCallout(partIdx);
        }
      }
    });

    // Sequentially snap each part into 0,0,0
    nexusData.assemblyParts.forEach((partCfg) => {
      const obj = parts[partCfg.key];
      if (!obj) return;
      assemblyTl.to(obj.position, {
        x: 0,
        y: 0,
        z: 0,
        duration: 1,
        ease: 'power3.out'
      });
    });
  }

  // ---------------------------------------------------------------------------
  // SCENE 2: BINDING
  // ---------------------------------------------------------------------------
  const bindBarFill = document.getElementById('binding-bar-fill');
  const bindStateText = document.getElementById('binding-state-text');
  const rxLedDot = document.getElementById('rx-led-dot');
  const rxLedText = document.getElementById('rx-led-text');

  if (!prefersReduced) {
    const bindingTl = gsap.timeline({
      scrollTrigger: {
        trigger: '#scene-binding',
        start: 'top bottom',
        end: 'bottom bottom',
        scrub: 0.6,
        onEnter: () => {
          txRoot.visible = true;
        },
        onLeaveBack: () => {
          txRoot.visible = false;
        },
        onUpdate: (self) => {
          const p = self.progress;
          const bindProgress = Math.min(1, Math.max(0, (p - 0.25) / 0.6));
          const isBound = bindProgress >= 0.95;

          if (bindBarFill) bindBarFill.style.width = `${Math.round(bindProgress * 100)}%`;
          if (bindStateText) {
            bindStateText.textContent = isBound ? 'BOUND' : 'BINDING...';
            bindStateText.style.color = isBound ? '#00e676' : '#00e5ff';
          }
          if (rxLedDot) {
            rxLedDot.classList.toggle('bound', isBound);
            rxLedDot.classList.toggle('blinking', !isBound);
          }
          if (rxLedText) {
            rxLedText.textContent = isBound ? 'SOLID LOCK' : 'SEARCHING...';
          }

          // Update 3D receiver LED material
          if (parts.receiverLed) {
            parts.receiverLed.material.color.setHex(isBound ? 0x00e676 : 0xff3b30);
            parts.receiverLed.material.emissive.setHex(isBound ? 0x00e676 : 0xff3b30);
          }

          updateTxScreen(bindProgress, isBound);
        }
      }
    });

    bindingTl
      .to(camera.position, { x: 2.3, y: 1.25, z: 2.8, duration: 0.4, ease: 'power2.out' }, 0)
      .to(txRoot.position, { x: 1.25, y: 0.72, z: 0.55, duration: 0.5, ease: 'power3.out' }, 0.1)
      .to(txRoot.rotation, { x: -0.15, y: -0.52, z: 0.04, duration: 0.5, ease: 'power2.out' }, 0.1);
  }

  // ---------------------------------------------------------------------------
  // SCENE 3: IGNITION
  // ---------------------------------------------------------------------------
  const hudRpm = document.getElementById('hud-rpm');
  const hudThrottle = document.getElementById('hud-throttle');
  const hudLights = document.getElementById('hud-lights');

  if (!prefersReduced) {
    let lastP = 0;
    const ignitionTl = gsap.timeline({
      scrollTrigger: {
        trigger: '#scene-ignition',
        start: 'top bottom',
        end: 'bottom bottom',
        scrub: 0.5,
        onUpdate: (self) => {
          const p = self.progress;
          const lightsOn = p > 0.12;
          const throttlePct = Math.round(Math.min(1, Math.max(0, (p - 0.15) / 0.7)) * 100);
          const rpm = Math.round(throttlePct * 184);

          if (hudLights) hudLights.textContent = lightsOn ? 'ON' : 'OFF';
          if (hudThrottle) hudThrottle.textContent = `${throttlePct}%`;
          if (hudRpm) hudRpm.textContent = rpm.toLocaleString();

          // Headlight emissive & beam
          const glow = lightsOn ? 2.4 : 0;
          if (parts.headlightL) parts.headlightL.material.emissiveIntensity = glow;
          if (parts.headlightR) parts.headlightR.material.emissiveIntensity = glow;
          headlightBeam.intensity = lightsOn ? 4.5 : 0;

          // Spin wheels proportional to scroll progress
          const spinDelta = (p - lastP) * 45;
          parts.wheelSpins.forEach((w) => {
            w.rotation.x += spinDelta;
          });
          lastP = p;
        }
      }
    });

    // Transmitter sticks tilt forward, car launches forward leaving cyan light trails
    ignitionTl
      .to(txParts.stickL?.rotation || {}, { x: -0.38, duration: 0.3 }, 0.1)
      .to(txParts.stickR?.rotation || {}, { y: 0.18, x: -0.25, duration: 0.3 }, 0.1)
      .to(txRoot.position, { y: -2.2, duration: 0.35, ease: 'power2.in' }, 0.35)
      .to([trailLeft.material, trailRight.material], { opacity: 0.9, duration: 0.25 }, 0.35)
      .to([trailLeft.scale, trailRight.scale], { z: 9.5, duration: 0.45 }, 0.38)
      .to(carRoot.position, { z: 14, duration: 0.6, ease: 'power3.in' }, 0.4)
      .to(studioRing.material, { opacity: 0, duration: 0.3 }, 0.5);
  }

  // ---------------------------------------------------------------------------
  // SCENE 4: REVEAL (Trails draw NEXUS logo + SplitText wordmark + tagline)
  // ---------------------------------------------------------------------------
  const logoPaths = document.querySelectorAll('#nexus-logo-svg path');
  const wordmarkEl = document.getElementById('nexus-wordmark');
  const taglineEl = document.getElementById('nexus-tagline');

  const splitWordmark = new SplitText(wordmarkEl, { type: 'chars' });

  if (prefersReduced) {
    gsap.set(logoPaths, { fillOpacity: 1, strokeOpacity: 0.3 });
    gsap.set(splitWordmark.chars, { opacity: 1, y: 0 });
    gsap.set(taglineEl, { opacity: 1, y: 0 });
  } else {
    logoPaths.forEach((pathEl) => {
      const len = pathEl.getTotalLength();
      gsap.set(pathEl, {
        strokeDasharray: len,
        strokeDashoffset: len,
        fillOpacity: 0,
        strokeOpacity: 1
      });
    });
    gsap.set(splitWordmark.chars, { opacity: 0, y: 24 });
    gsap.set(taglineEl, { opacity: 0, y: 14 });

    const revealTl = gsap.timeline({
      scrollTrigger: {
        trigger: '#scene-reveal',
        start: 'top 75%',
        end: 'bottom bottom',
        scrub: 0.7
      }
    });

    revealTl
      .to(logoPaths, {
        strokeDashoffset: 0,
        duration: 1.1,
        stagger: 0.1,
        ease: 'power2.inOut'
      })
      .to(
        logoPaths,
        {
          fillOpacity: 1,
          strokeOpacity: 0.25,
          duration: 0.55,
          ease: 'power2.out'
        },
        '-=0.2'
      )
      .to(
        splitWordmark.chars,
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power3.out'
        },
        '-=0.3'
      )
      .to(
        taglineEl,
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          ease: 'power2.out'
        },
        '-=0.15'
      );
  }
}
