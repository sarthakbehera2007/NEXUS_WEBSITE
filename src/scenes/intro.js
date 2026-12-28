import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { nexusData } from '../data/data.js';
import { soundEngine } from '../audio/soundEngine.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

/**
 * One Pinned Intro (700% desktop / 450% phone, pure #000000 black, scrub 1, fully reversible)
 * 0-35%:   Assembly (assembly.mp4 frames 1->96 exploded -> assembled, one label at a time)
 * 35-55%:  Car moves left & shrinks to 50% width; transmitter rises on right (BINDING... -> BOUND)
 * 55-75%:  Transmitter fades out; car swaps seamlessly to full-screen unclipped car-drive.png,
 *          headlights glow + 2px shake -> squat -> launch lower-left past -10% edge -> hide
 * 75-92%:  NEXUS logo wipes in, NEXUS letters rise, "Assemble. Activate. Launch." (navbar drops in)
 * 92-100%: Hold NEXUS reveal cleanly into About
 */
export function initIntro({ assemblyFrames }, globalUI, lenis) {
  const carBox = document.getElementById('car-frame-box');
  const canvas = document.getElementById('intro-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const svgOverlay = document.getElementById('leader-overlay');
  const skipBtn = document.getElementById('skip-intro-btn');

  const driveLayer = document.getElementById('drive-layer');
  const driveActor = document.getElementById('drive-car-actor');
  const driveCarImg = document.getElementById('drive-car-img');
  const driveReflection = document.getElementById('drive-reflection');
  const driveBlurNode = document.getElementById('drive-blur-node');
  const headlightL = document.getElementById('drive-headlight-l');
  const headlightR = document.getElementById('drive-headlight-r');
  const driveTrails = document.getElementById('drive-trails');
  const trail1 = document.getElementById('drive-trail-1');
  const trail2 = document.getElementById('drive-trail-2');

  const txRig = document.getElementById('tx-rig');
  const txOledState = document.getElementById('tx-oled-state');
  const txOledBar = document.getElementById('tx-oled-bar');
  const txOledMeta = document.getElementById('tx-oled-meta');

  const revealLogo = document.getElementById('reveal-logo');
  const revealWordmark = document.getElementById('reveal-wordmark');
  const revealTagline = document.getElementById('reveal-tagline');

  const split = new SplitText(revealWordmark, { type: 'chars', charsClass: 'char' });

  // Build leader-line SVG groups dynamically
  svgOverlay.innerHTML = '';
  const labelEls = nexusData.frameLabels.map((item) => {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'leader-group');

    const line = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    line.setAttribute('class', 'leader-line');
    line.setAttribute(
      'points',
      `${item.dot[0]},${item.dot[1]} ${item.elbow[0]},${item.elbow[1]} ${item.endPos[0]},${item.endPos[1]}`
    );

    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    dot.setAttribute('class', 'leader-dot');
    dot.setAttribute('cx', String(item.dot[0]));
    dot.setAttribute('cy', String(item.dot[1]));
    dot.setAttribute('r', '4.5');

    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('class', 'leader-text');
    const padX = item.align === 'end' ? -10 : 10;
    text.setAttribute('x', String(item.endPos[0] + padX));
    text.setAttribute('y', String(item.endPos[1] + 5));
    text.setAttribute('text-anchor', item.align);
    text.textContent = item.text;

    g.appendChild(line);
    g.appendChild(dot);
    g.appendChild(text);
    svgOverlay.appendChild(g);
    return { cfg: item, group: g };
  });

  let lastDrawKey = '';

  function resizeCanvas() {
    const w = carBox.offsetWidth;
    const h = carBox.offsetHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    lastDrawKey = '';
  }

  function drawImageContained(img, key) {
    if (!img || key === lastDrawKey) return;
    lastDrawKey = key;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  }

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  if (skipBtn) {
    skipBtn.addEventListener('click', () => {
      const target = document.getElementById('main-content');
      if (target && lenis) {
        lenis.scrollTo(target, { duration: 1.0 });
      } else if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: reduce)', () => {
    drawImageContained(assemblyFrames[assemblyFrames.length - 1], 'reduced');
    gsap.set(revealLogo, { opacity: 1, clipPath: 'inset(0 0% 0 0)' });
    gsap.set(split.chars, { opacity: 1, y: 0 });
    gsap.set(revealTagline, { opacity: 1, y: 0 });
    globalUI.setNavbarVisible(true);
  });

  mm.add(
    {
      isDesktop: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
      isPhone: '(max-width: 767px) and (prefers-reduced-motion: no-preference)'
    },
    (context) => {
      const { isPhone } = context.conditions;

      let lastActiveLabel = '';
      let bindBeeped = false;
      let boundToned = false;
      let driveWhined = false;
      let nexusHitPlayed = false;

      function renderProgress(p) {
        // 1. Assembly canvas frames (0-55%, then swaps seamlessly to #drive-layer at 59%)
        const lastIdx = assemblyFrames.length - 1;
        if (p < 0.35) {
          const ratio = Math.max(0, p / 0.35);
          const idx = Math.min(lastIdx, Math.round(ratio * lastIdx));
          drawImageContained(assemblyFrames[idx], `asm_${idx}`);
        } else {
          drawImageContained(assemblyFrames[lastIdx], `asm_${lastIdx}`);
        }

        // 2. Leader labels (0-35% only, one at a time) + click sound when part locks
        let activeLbl = '';
        labelEls.forEach(({ cfg, group }) => {
          const show = p >= cfg.start && p <= cfg.end;
          group.style.opacity = show ? '1' : '0';
          if (show) activeLbl = cfg.id;
        });
        if (activeLbl && activeLbl !== lastActiveLabel) {
          soundEngine.playClick();
        }
        lastActiveLabel = activeLbl;

        // 3. Transmitter OLED state (35-55%) + BINDING/BOUND cues
        const bindP = Math.min(1, Math.max(0, (p - 0.4) / 0.12));
        const isBound = bindP >= 0.96;
        if (p >= 0.4 && p < 0.5 && !bindBeeped) {
          bindBeeped = true;
          soundEngine.playBindBeep();
        } else if (p < 0.36) {
          bindBeeped = false;
        }
        if (isBound && p < 0.56 && !boundToned) {
          boundToned = true;
          soundEngine.playBoundTone();
        } else if (!isBound) {
          boundToned = false;
        }

        if (txOledBar) txOledBar.style.transform = `scaleX(${bindP})`;
        if (txOledState) {
          txOledState.textContent = isBound ? 'BOUND' : 'BINDING...';
          txOledState.style.color = isBound ? '#30A46C' : '#FF6A13';
        }
        if (txOledMeta) {
          txOledMeta.textContent = isBound ? 'LINK LOCKED • 2.1MS' : `SYNC ${Math.round(bindP * 100)}%`;
        }

        // 4. Directional motion blur + motor whine on drive
        if (p >= 0.635 && p < 0.72 && !driveWhined) {
          driveWhined = true;
          soundEngine.playMotorWhine();
        } else if (p < 0.60) {
          driveWhined = false;
        }

        if (driveBlurNode) {
          const launchT = Math.min(1, Math.max(0, (p - 0.62) / 0.11));
          const blurX = (launchT * launchT * 11).toFixed(2);
          const blurY = (launchT * launchT * 3.5).toFixed(2);
          driveBlurNode.setAttribute('stdDeviation', `${blurX} ${blurY}`);
        }

        // 5. Soft hit at NEXUS reveal
        if (p >= 0.76 && !nexusHitPlayed) {
          nexusHitPlayed = true;
          soundEngine.playNexusHit();
        } else if (p < 0.71) {
          nexusHitPlayed = false;
        }

        // 6. Navbar hidden during intro; drops in after NEXUS appears (>= 0.84)
        globalUI.setNavbarVisible(p >= 0.84);
        if (skipBtn) skipBtn.style.opacity = p >= 0.84 ? '0' : '1';
      }

      gsap.set(driveLayer, { opacity: 0 });
      gsap.set([headlightL, headlightR], { opacity: 0 });
      gsap.set(driveTrails, { opacity: 0 });
      gsap.set([trail1, trail2], { scaleX: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '#intro-section',
          start: 'top top',
          end: isPhone ? '+=450%' : '+=700%',
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          onUpdate: (self) => {
            renderProgress(self.progress);
          }
        }
      });

      // Slow 1.00 -> 1.05 zoom during assembly (0-35%)
      tl.fromTo(carBox, { scale: 1.0 }, { scale: 1.05, duration: 0.35, ease: 'none' }, 0);

      // 35-55%: Car moves left & shrinks to 50% width; Transmitter rises on right
      tl.to(
        carBox,
        {
          xPercent: isPhone ? 0 : -24,
          yPercent: isPhone ? -24 : 0,
          scale: isPhone ? 0.62 : 0.77,
          duration: 0.08,
          ease: 'power2.inOut'
        },
        0.35
      );
      tl.to(
        txRig,
        {
          y: 0,
          opacity: 1,
          duration: 0.08,
          ease: 'power3.out'
        },
        0.36
      );

      // 55-58%: Transmitter fades out; car returns to centre
      tl.to(
        txRig,
        {
          opacity: 0,
          y: 40,
          duration: 0.04,
          ease: 'power2.in'
        },
        0.55
      );
      tl.to(
        carBox,
        {
          xPercent: 0,
          yPercent: 0,
          scale: 1,
          duration: 0.04,
          ease: 'power2.inOut'
        },
        0.55
      );

      // Swap cleanly from assembly canvas to full-screen #drive-layer at 0.59 (no jump)
      tl.set(driveLayer, { opacity: 1 }, 0.59);
      tl.set(carBox, { opacity: 0 }, 0.59);

      // 1. Hold (0.59-0.615): Headlight glow fades in + 2px shake
      tl.to([headlightL, headlightR], { opacity: 1, duration: 0.02, ease: 'power2.out' }, 0.59);
      tl.to(
        driveActor,
        {
          keyframes: [
            { x: -2, y: 1, duration: 0.006 },
            { x: 2, y: -1, duration: 0.006 },
            { x: -1, y: 2, duration: 0.006 },
            { x: 0, y: 0, duration: 0.006 }
          ]
        },
        0.59
      );

      // 2. Squat (0.615-0.635): moves 1% back to upper right, lowers 3px
      tl.to(
        driveActor,
        {
          xPercent: 1,
          yPercent: -0.6,
          y: 3,
          duration: 0.02,
          ease: 'power2.inOut'
        },
        0.615
      );

      // 3. Launch & 4. Exit (0.635-0.745): accelerates toward lower-left past -10% edge, scaling 1 -> 1.25
      tl.to(driveTrails, { opacity: 1, duration: 0.015 }, 0.635);
      tl.to([trail1, trail2], { scaleX: 1, duration: 0.075, ease: 'power2.in' }, 0.635);
      tl.to(
        driveActor,
        {
          x: isPhone ? '-130vw' : '-118vw',
          y: isPhone ? '34vh' : '42vh',
          scale: 1.25,
          duration: 0.1,
          ease: 'power3.in'
        },
        0.635
      );

      // Fade trails & hide car layer completely, overlapping into NEXUS logo wipe with zero empty frame
      tl.to([driveTrails, driveReflection], { opacity: 0, duration: 0.025, ease: 'power1.out' }, 0.71);
      tl.set(driveLayer, { opacity: 0 }, 0.735);

      // 71.5-92%: Straight into NEXUS logo wipe with zero empty screen
      tl.to(
        revealLogo,
        {
          opacity: 1,
          clipPath: 'inset(0 0% 0 0)',
          duration: 0.045,
          ease: 'power2.inOut'
        },
        0.715
      );
      tl.to(
        split.chars,
        {
          opacity: 1,
          y: 0,
          duration: 0.05,
          stagger: 0.007,
          ease: 'power3.out'
        },
        0.775
      );
      tl.to(
        revealTagline,
        {
          opacity: 1,
          y: 0,
          duration: 0.04,
          ease: 'power2.out'
        },
        0.825
      );

      // 92-100%: Hold NEXUS reveal cleanly into About
      tl.to({}, { duration: 0.08 }, 0.92);

      renderProgress(0);

      return () => {
        tl.kill();
      };
    }
  );
}
