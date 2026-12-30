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
 *          studio light -> slow camera push -> preload -> launch lower-left -> NEXUS reveal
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
  const driveStudio = document.getElementById('drive-studio');
  const floorLight = document.getElementById('drive-floor-light');
  const contactShadow = document.getElementById('drive-contact-shadow');
  const afterimage = document.getElementById('drive-afterimage');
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
  let lastDrawImage = null;

  function resizeCanvas() {
    const w = carBox.offsetWidth;
    const h = carBox.offsetHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    const previousKey = lastDrawKey;
    lastDrawKey = '';
    if (lastDrawImage) drawImageContained(lastDrawImage, previousKey);
  }

  function drawImageContained(img, key) {
    if (!img || key === lastDrawKey) return;
    lastDrawKey = key;
    lastDrawImage = img;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const scale = Math.min(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
    const width = img.naturalWidth * scale;
    const height = img.naturalHeight * scale;
    ctx.drawImage(img, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
  }

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function skipIntro() {
    const target = document.getElementById('main-content');
    if (target && lenis) {
      lenis.scrollTo(target, { duration: 1.0 });
    } else if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }
  skipBtn?.addEventListener('click', skipIntro);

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

        // 4. Motor whine during the launch; light trails are scrubbed by the timeline.
        if (p >= 0.635 && p < 0.72 && !driveWhined) {
          driveWhined = true;
          soundEngine.playMotorWhine();
        } else if (p < 0.60) {
          driveWhined = false;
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
      gsap.set([driveStudio, floorLight, contactShadow, afterimage, driveTrails], { opacity: 0 });
      gsap.set(driveActor, { xPercent: 0, yPercent: 0, x: 0, y: 0, scale: 1 });
      gsap.set(afterimage, { x: 0, y: 0 });
      gsap.set([trail1, trail2], { scaleX: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '#intro-section',
          start: 'top top',
          end: isPhone ? '+=450%' : '+=700%',
          pin: true,
          scrub: 1,
          anticipatePin: 1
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

      // Crossfade aligned 16:9 images on black, then light the studio behind the car.
      tl.to(driveLayer, { opacity: 1, duration: 0.012, ease: 'none' }, 0.59);
      tl.to(carBox, { opacity: 0, duration: 0.012, ease: 'none' }, 0.59);
      tl.to(driveStudio, { opacity: 1, duration: 0.035, ease: 'power2.out' }, 0.602);
      tl.to(floorLight, { opacity: 1, duration: 0.035, ease: 'power2.out' }, 0.602);
      tl.to(contactShadow, { opacity: 1, duration: 0.025, ease: 'power2.out' }, 0.602);

      // Slow camera push: keep the body in its original proportions and colors.
      tl.to(driveActor, {
        scale: isPhone ? 1.035 : 1.075,
        duration: 0.033,
        ease: 'sine.inOut'
      }, 0.602);

      // Brief suspension/load-up beat, using whole-car movement rather than distortion.
      tl.to(driveActor, {
        x: isPhone ? 3 : 6,
        y: 2,
        duration: 0.013,
        ease: 'sine.inOut'
      }, 0.632);

      // Launch: preserve the sharp original car, add a soft trailing duplicate only at speed.
      tl.to(driveTrails, { opacity: 0.82, duration: 0.045, ease: 'power2.in' }, 0.649);
      tl.to([trail1, trail2], { scaleX: 1, duration: 0.071, ease: 'power2.in' }, 0.649);
      tl.to(afterimage, {
        opacity: 0.26,
        x: isPhone ? '5vw' : '8vw',
        y: isPhone ? '-3vh' : '-3.5vh',
        duration: 0.067,
        ease: 'power2.in'
      }, 0.649);
      tl.to(driveActor, {
        x: isPhone ? '-132vw' : '-118vw',
        y: isPhone ? '36vh' : '48vh',
        scale: isPhone ? 1.12 : 1.20,
        duration: 0.096,
        ease: 'power3.in'
      }, 0.649);

      // Fade atmospheric light as the car exits; overlap the logo reveal.
      tl.to([driveStudio, floorLight, driveTrails, afterimage, contactShadow], {
        opacity: 0,
        duration: 0.031,
        ease: 'power2.inOut'
      }, 0.716);
      tl.to(driveLayer, { opacity: 0, duration: 0.012, ease: 'none' }, 0.735);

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

      // Use the scrubbed timeline progress, not raw scroll position, to keep frame
      // changes, sound cues and the navbar synchronized when scrolling quickly.
      tl.eventCallback('onUpdate', () => renderProgress(tl.progress()));
      renderProgress(0);

      return () => {
        tl.scrollTrigger?.kill();
        tl.kill();
      };
    }
  );

  return () => {
    mm.revert();
    window.removeEventListener('resize', resizeCanvas);
    skipBtn?.removeEventListener('click', skipIntro);
    split.revert();
  };
}
