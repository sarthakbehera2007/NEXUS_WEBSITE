import gsap from 'gsap';
import { soundEngine } from '../audio/soundEngine.js';
import '../styles/footerDebris.css';

/**
 * Shared SVG gradient definitions for realistic top-left metallic, copper,
 * dark steel, and electric cyan/orange accents.
 */
const SHARED_DEFS_SVG = `
  <svg width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">
    <defs>
      <linearGradient id="fdSilver" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#F2F4F8" />
        <stop offset="48%" stop-color="#9AA5B8" />
        <stop offset="100%" stop-color="#394252" />
      </linearGradient>
      <linearGradient id="fdSteel" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#8B949E" />
        <stop offset="50%" stop-color="#3C4554" />
        <stop offset="100%" stop-color="#171C26" />
      </linearGradient>
      <linearGradient id="fdCopper" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FFB37A" />
        <stop offset="45%" stop-color="#D97334" />
        <stop offset="100%" stop-color="#6B2D0E" />
      </linearGradient>
      <linearGradient id="fdGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FFE694" />
        <stop offset="55%" stop-color="#E5A93B" />
        <stop offset="100%" stop-color="#7D540C" />
      </linearGradient>
      <linearGradient id="fdDarkBody" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#2B3344" />
        <stop offset="55%" stop-color="#131823" />
        <stop offset="100%" stop-color="#07090D" />
      </linearGradient>
      <linearGradient id="fdCyanGlow" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#B8EEFF" />
        <stop offset="50%" stop-color="#3DC8FF" />
        <stop offset="100%" stop-color="#0F6B94" />
      </linearGradient>
      <linearGradient id="fdAmberGlow" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FFD4A3" />
        <stop offset="50%" stop-color="#FF6A13" />
        <stop offset="100%" stop-color="#9E3704" />
      </linearGradient>
      <linearGradient id="fdCeramic" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#F2D0A9" />
        <stop offset="55%" stop-color="#C99B6B" />
        <stop offset="100%" stop-color="#7A5634" />
      </linearGradient>
      <radialGradient id="fdBall" cx="32%" cy="28%" r="70%">
        <stop offset="0%" stop-color="#FFFFFF" />
        <stop offset="45%" stop-color="#B8C2D1" />
        <stop offset="100%" stop-color="#2E3644" />
      </radialGradient>
    </defs>
  </svg>
`;

/**
 * Generates an accurate involute-style spur gear path with N even teeth.
 */
function buildGearPath(cx, cy, teeth, outerR, rootR) {
  const pts = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.18;
    const a2 = a0 + step * 0.3;
    const a3 = a0 + step * 0.52;
    const a4 = a0 + step * 0.64;
    pts.push(
      `${(cx + Math.cos(a0) * rootR).toFixed(2)},${(cy + Math.sin(a0) * rootR).toFixed(2)}`,
      `${(cx + Math.cos(a1) * rootR).toFixed(2)},${(cy + Math.sin(a1) * rootR).toFixed(2)}`,
      `${(cx + Math.cos(a2) * outerR).toFixed(2)},${(cy + Math.sin(a2) * outerR).toFixed(2)}`,
      `${(cx + Math.cos(a3) * outerR).toFixed(2)},${(cy + Math.sin(a3) * outerR).toFixed(2)}`,
      `${(cx + Math.cos(a4) * rootR).toFixed(2)},${(cy + Math.sin(a4) * rootR).toFixed(2)}`
    );
  }
  return `M${pts[0]} L${pts.slice(1).join(' L')} Z`;
}

const GEAR_10_PATH = buildGearPath(32, 32, 10, 28, 22.5);

/**
 * 20 bespoke mechanical & electronic inline SVGs (strictly code-drawn, zero external assets).
 */
const PART_SVGS = {
  // 1. Spur Gear
  'spur-gear': () => `
    <svg viewBox="0 0 64 64" fill="none">
      <path d="${GEAR_10_PATH}" fill="url(#fdSilver)" stroke="#161C26" stroke-width="1.3" />
      <circle cx="32" cy="32" r="17" fill="#18202D" stroke="#C9CED6" stroke-opacity="0.45" stroke-width="1.2" />
      <circle cx="32" cy="21" r="3.4" fill="#07090D" />
      <circle cx="43" cy="32" r="3.4" fill="#07090D" />
      <circle cx="32" cy="43" r="3.4" fill="#07090D" />
      <circle cx="21" cy="32" r="3.4" fill="#07090D" />
      <circle cx="32" cy="32" r="6.5" fill="url(#fdSilver)" stroke="#0D1220" stroke-width="1.2" />
      <circle cx="32" cy="32" r="3.2" fill="#07090D" />
      <path d="M16 18 A20 20 0 0 1 44 15" stroke="#FFFFFF" stroke-opacity="0.4" stroke-width="1.2" stroke-linecap="round" />
    </svg>
  `,

  // 2. Hex Nut
  'hex-nut': () => `
    <svg viewBox="0 0 64 64" fill="none">
      <polygon points="32,6 54.5,19 54.5,45 32,58 9.5,45 9.5,19" fill="url(#fdSteel)" stroke="#C9CED6" stroke-opacity="0.55" stroke-width="1.4" />
      <circle cx="32" cy="32" r="17" fill="none" stroke="#131823" stroke-width="2" />
      <circle cx="32" cy="32" r="11" fill="#07090D" stroke="#8B949E" stroke-width="1.5" />
      <path d="M23 27 A10.5 10.5 0 0 1 41 27" stroke="#3DC8FF" stroke-opacity="0.55" stroke-width="1.1" />
      <path d="M23 37 A10.5 10.5 0 0 0 41 37" stroke="#C9CED6" stroke-opacity="0.45" stroke-width="1.1" />
      <polyline points="12,20 32,8 52,20" stroke="#FFFFFF" stroke-opacity="0.38" stroke-width="1.1" />
    </svg>
  `,

  // 3. Hex Bolt
  'hex-bolt': () => `
    <svg viewBox="0 0 64 64" fill="none">
      <g transform="rotate(-30 32 32)">
        <rect x="25" y="24" width="14" height="31" rx="2.5" fill="url(#fdSilver)" stroke="#18202C" stroke-width="1.2" />
        <line x1="25" y1="30" x2="39" y2="33" stroke="#1E2634" stroke-width="1.4" />
        <line x1="25" y1="36" x2="39" y2="39" stroke="#1E2634" stroke-width="1.4" />
        <line x1="25" y1="42" x2="39" y2="45" stroke="#1E2634" stroke-width="1.4" />
        <line x1="25" y1="48" x2="39" y2="51" stroke="#1E2634" stroke-width="1.4" />
        <polygon points="18,11 46,11 48,24 16,24" fill="url(#fdSteel)" stroke="#C9CED6" stroke-opacity="0.6" stroke-width="1.3" />
        <line x1="27" y1="11" x2="27" y2="24" stroke="#131823" stroke-width="1.2" />
        <line x1="37" y1="11" x2="37" y2="24" stroke="#131823" stroke-width="1.2" />
        <line x1="19" y1="13" x2="44" y2="13" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="1.1" />
      </g>
    </svg>
  `,

  // 4. Phillips-Head Screw
  'phillips-screw': () => `
    <svg viewBox="0 0 64 64" fill="none">
      <g transform="rotate(28 32 32)">
        <polygon points="27,22 37,22 34,53 32,57 30,53" fill="url(#fdSilver)" stroke="#171C26" stroke-width="1.1" />
        <line x1="27" y1="28" x2="37" y2="30" stroke="#232C3B" stroke-width="1.3" />
        <line x1="28" y1="34" x2="36" y2="36" stroke="#232C3B" stroke-width="1.3" />
        <line x1="29" y1="40" x2="35" y2="42" stroke="#232C3B" stroke-width="1.3" />
        <line x1="30" y1="46" x2="34" y2="48" stroke="#232C3B" stroke-width="1.3" />
        <path d="M18 22 C18 11, 46 11, 46 22 Z" fill="url(#fdSteel)" stroke="#C9CED6" stroke-opacity="0.55" stroke-width="1.2" />
        <line x1="28" y1="15" x2="36" y2="15" stroke="#07090D" stroke-width="2" stroke-linecap="round" />
        <line x1="32" y1="11.5" x2="32" y2="18.5" stroke="#07090D" stroke-width="2" stroke-linecap="round" />
      </g>
    </svg>
  `,

  // 5. Flat Washer
  'flat-washer': () => `
    <svg viewBox="0 0 64 64" fill="none">
      <path fill-rule="evenodd" clip-rule="evenodd"
        d="M32 8 A24 24 0 1 0 32 56 A24 24 0 1 0 32 8 Z M32 21 A11 11 0 1 1 32 43 A11 11 0 1 1 32 21 Z"
        fill="url(#fdSilver)" stroke="#232B3A" stroke-width="1.2" />
      <path d="M15 20 A21 21 0 0 1 44 14" stroke="#FFFFFF" stroke-opacity="0.55" stroke-width="1.3" stroke-linecap="round" />
      <circle cx="32" cy="32" r="11" fill="none" stroke="#0D1220" stroke-width="1.4" />
    </svg>
  `,

  // 6. Coil Spring
  'coil-spring': () => `
    <svg viewBox="0 0 64 64" fill="none">
      <g transform="rotate(-20 32 32)">
        <path d="M22 12 H42" stroke="url(#fdSilver)" stroke-width="3.2" stroke-linecap="round" />
        <path d="M20 19 C14 19, 14 24, 32 24 C50 24, 50 19, 44 19" stroke="url(#fdSteel)" stroke-width="3.4" stroke-linecap="round" />
        <path d="M20 27 C14 27, 14 32, 32 32 C50 32, 50 27, 44 27" stroke="url(#fdSilver)" stroke-width="3.4" stroke-linecap="round" />
        <path d="M20 35 C14 35, 14 40, 32 40 C50 40, 50 35, 44 35" stroke="url(#fdSteel)" stroke-width="3.4" stroke-linecap="round" />
        <path d="M20 43 C14 43, 14 48, 32 48 C50 48, 50 43, 44 43" stroke="url(#fdSilver)" stroke-width="3.4" stroke-linecap="round" />
        <path d="M22 52 H42" stroke="url(#fdSilver)" stroke-width="3.2" stroke-linecap="round" />
      </g>
    </svg>
  `,

  // 7. Ball Bearing
  'ball-bearing': () => `
    <svg viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="32" r="24" fill="url(#fdSteel)" stroke="#C9CED6" stroke-opacity="0.55" stroke-width="1.3" />
      <circle cx="32" cy="32" r="18.5" fill="#0B0F18" stroke="#434C5C" stroke-width="1" />
      <circle cx="32" cy="32" r="14.5" fill="none" stroke="#3DC8FF" stroke-opacity="0.35" stroke-width="1.4" stroke-dasharray="3 3" />
      <circle cx="32" cy="17.5" r="3.4" fill="url(#fdBall)" />
      <circle cx="42.2" cy="21.8" r="3.4" fill="url(#fdBall)" />
      <circle cx="46.5" cy="32" r="3.4" fill="url(#fdBall)" />
      <circle cx="42.2" cy="42.2" r="3.4" fill="url(#fdBall)" />
      <circle cx="32" cy="46.5" r="3.4" fill="url(#fdBall)" />
      <circle cx="21.8" cy="42.2" r="3.4" fill="url(#fdBall)" />
      <circle cx="17.5" cy="32" r="3.4" fill="url(#fdBall)" />
      <circle cx="21.8" cy="21.8" r="3.4" fill="url(#fdBall)" />
      <circle cx="32" cy="32" r="11" fill="url(#fdSilver)" stroke="#161C26" stroke-width="1.2" />
      <circle cx="32" cy="32" r="6" fill="#07090D" />
    </svg>
  `,

  // 8. Resistor (4 color bands + bent leads)
  'resistor': () => `
    <svg viewBox="0 0 64 64" fill="none">
      <g transform="rotate(-18 32 32)">
        <polyline points="6,42 12,32 52,32 58,42" stroke="url(#fdSilver)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M16 26 C18 24, 21 24, 24 25.5 H40 C43 24, 46 24, 48 26 V38 C46 40, 43 40, 40 38.5 H24 C21 40, 18 40, 16 38 Z" fill="url(#fdCeramic)" stroke="#231910" stroke-width="1.1" />
        <rect x="21" y="25" width="3" height="14" fill="#6E3B1E" />
        <rect x="27" y="25.5" width="3" height="13" fill="#141820" />
        <rect x="33" y="25.5" width="3" height="13" fill="#FF6A13" />
        <rect x="40" y="25" width="2.8" height="14" fill="#E5A93B" />
        <line x1="18" y1="27.5" x2="46" y2="27.5" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="1" />
      </g>
    </svg>
  `,

  // 9. Electrolytic Capacitor
  'electrolytic-cap': () => `
    <svg viewBox="0 0 64 64" fill="none">
      <g transform="rotate(14 32 32)">
        <line x1="26" y1="42" x2="26" y2="57" stroke="url(#fdSilver)" stroke-width="2.4" stroke-linecap="round" />
        <line x1="38" y1="42" x2="38" y2="54" stroke="url(#fdSilver)" stroke-width="2.4" stroke-linecap="round" />
        <rect x="19" y="13" width="26" height="30" rx="4" fill="#162947" stroke="#8B949E" stroke-width="1.2" />
        <rect x="36" y="13" width="6.5" height="30" rx="1" fill="#C9CED6" fill-opacity="0.88" />
        <line x1="39.2" y1="18" x2="39.2" y2="24" stroke="#162947" stroke-width="1.5" />
        <line x1="39.2" y1="30" x2="39.2" y2="36" stroke="#162947" stroke-width="1.5" />
        <ellipse cx="32" cy="13" rx="13" ry="3.5" fill="url(#fdSilver)" stroke="#1D2638" stroke-width="1" />
        <line x1="26" y1="13" x2="38" y2="13" stroke="#1D2638" stroke-width="0.9" />
      </g>
    </svg>
  `,

  // 10. Ceramic Disc Capacitor
  'ceramic-cap': () => `
    <svg viewBox="0 0 64 64" fill="none">
      <g transform="rotate(-12 32 32)">
        <line x1="25" y1="36" x2="23" y2="56" stroke="url(#fdSilver)" stroke-width="2.1" stroke-linecap="round" />
        <line x1="39" y1="36" x2="41" y2="56" stroke="url(#fdSilver)" stroke-width="2.1" stroke-linecap="round" />
        <circle cx="32" cy="26" r="14" fill="url(#fdAmberGlow)" stroke="#522106" stroke-width="1.2" />
        <path d="M22 18 A12 12 0 0 1 40 16" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="1.2" stroke-linecap="round" />
        <text x="32" y="29" text-anchor="middle" font-family="monospace" font-size="8.5" font-weight="700" fill="#2A1103">104</text>
      </g>
    </svg>
  `,

  // 11. LED (Cyan or Amber tinted dome, internal anvil, unequal leads)
  'led': (idx = 0) => {
    const isAmber = idx > 10;
    const domeGrad = isAmber ? 'url(#fdAmberGlow)' : 'url(#fdCyanGlow)';
    const rimStroke = isAmber ? '#FFD4A3' : '#9FE4FF';
    const baseFill = isAmber ? '#FF6A13' : '#3DC8FF';
    const baseStroke = isAmber ? '#7A2B04' : '#124E69';
    return `
    <svg viewBox="0 0 64 64" fill="none">
      <g transform="rotate(20 32 32)">
        <line x1="27" y1="38" x2="27" y2="58" stroke="url(#fdSilver)" stroke-width="2.2" stroke-linecap="round" />
        <line x1="37" y1="38" x2="37" y2="53" stroke="url(#fdSilver)" stroke-width="2.2" stroke-linecap="round" />
        <path d="M22 36 V22 A10 10 0 0 1 42 22 V36 Z" fill="${domeGrad}" fill-opacity="0.82" stroke="${rimStroke}" stroke-width="1.1" />
        <rect x="20" y="34" width="24" height="4.5" rx="1.5" fill="${baseFill}" fill-opacity="0.9" stroke="${baseStroke}" stroke-width="0.9" />
        <polygon points="26,34 26,23 31,25 31,34" fill="#1C2838" fill-opacity="0.85" />
        <polygon points="34,34 34,24 38,24 38,34" fill="#1C2838" fill-opacity="0.85" />
        <path d="M25 19 A7 7 0 0 1 32 14" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="1.4" stroke-linecap="round" />
      </g>
    </svg>
  `;
  },

  // 12. Diode (Dark cylinder + silver cathode band)
  'diode': () => `
    <svg viewBox="0 0 64 64" fill="none">
      <g transform="rotate(34 32 32)">
        <line x1="7" y1="32" x2="57" y2="32" stroke="url(#fdSilver)" stroke-width="2.5" stroke-linecap="round" />
        <rect x="19" y="24" width="26" height="16" rx="2.5" fill="url(#fdDarkBody)" stroke="#556073" stroke-width="1.1" />
        <rect x="37" y="24.5" width="4.5" height="15" fill="url(#fdSilver)" />
        <line x1="21" y1="26.5" x2="43" y2="26.5" stroke="#FFFFFF" stroke-opacity="0.25" stroke-width="1" />
      </g>
    </svg>
  `,

  // 13. TO-92 Transistor (D-shape + 3 leads)
  'transistor-to92': () => `
    <svg viewBox="0 0 64 64" fill="none">
      <g transform="rotate(-14 32 32)">
        <polyline points="25,34 25,46 21,55" stroke="url(#fdSilver)" stroke-width="2" stroke-linecap="round" />
        <line x1="32" y1="34" x2="32" y2="56" stroke="url(#fdSilver)" stroke-width="2" stroke-linecap="round" />
        <polyline points="39,34 39,46 43,55" stroke="url(#fdSilver)" stroke-width="2" stroke-linecap="round" />
        <path d="M21 15 H43 V33 C43 35.5, 21 35.5, 21 33 Z" fill="url(#fdDarkBody)" stroke="#707B8E" stroke-width="1.2" />
        <ellipse cx="32" cy="15" rx="11" ry="3.2" fill="#2A3345" stroke="#8B949E" stroke-width="1" />
        <line x1="24" y1="21" x2="39" y2="21" stroke="#9AA5B8" stroke-opacity="0.5" stroke-width="1.1" />
        <line x1="24" y1="25" x2="35" y2="25" stroke="#3DC8FF" stroke-opacity="0.5" stroke-width="1.1" />
      </g>
    </svg>
  `,

  // 14. DIP IC Chip (8-pin DIP + notch + pin-1 dot)
  'dip-ic': () => `
    <svg viewBox="0 0 64 64" fill="none">
      <g transform="rotate(16 32 32)">
        <rect x="14" y="18" width="5" height="4" rx="1" fill="url(#fdSilver)" />
        <rect x="14" y="26" width="5" height="4" rx="1" fill="url(#fdSilver)" />
        <rect x="14" y="34" width="5" height="4" rx="1" fill="url(#fdSilver)" />
        <rect x="14" y="42" width="5" height="4" rx="1" fill="url(#fdSilver)" />
        <rect x="45" y="18" width="5" height="4" rx="1" fill="url(#fdSilver)" />
        <rect x="45" y="26" width="5" height="4" rx="1" fill="url(#fdSilver)" />
        <rect x="45" y="34" width="5" height="4" rx="1" fill="url(#fdSilver)" />
        <rect x="45" y="42" width="5" height="4" rx="1" fill="url(#fdSilver)" />
        <rect x="19" y="13" width="26" height="38" rx="3" fill="url(#fdDarkBody)" stroke="#8B949E" stroke-width="1.2" />
        <path d="M27 13 A5 5 0 0 0 37 13" fill="#07090D" stroke="#6E788C" stroke-width="1" />
        <circle cx="24" cy="20" r="2" fill="#3DC8FF" />
        <line x1="25" y1="30" x2="39" y2="30" stroke="#9AA5B8" stroke-opacity="0.45" stroke-width="1.3" />
        <line x1="25" y1="35" x2="35" y2="35" stroke="#9AA5B8" stroke-opacity="0.35" stroke-width="1.3" />
      </g>
    </svg>
  `,

  // 15. Crystal Oscillator
  'crystal': () => `
    <svg viewBox="0 0 64 64" fill="none">
      <g transform="rotate(-24 32 32)">
        <line x1="26" y1="38" x2="26" y2="56" stroke="url(#fdSilver)" stroke-width="2.1" stroke-linecap="round" />
        <line x1="38" y1="38" x2="38" y2="56" stroke="url(#fdSilver)" stroke-width="2.1" stroke-linecap="round" />
        <rect x="18" y="14" width="28" height="23" rx="11.5" fill="url(#fdSilver)" stroke="#232C3B" stroke-width="1.2" />
        <rect x="16" y="34" width="32" height="5" rx="1.5" fill="url(#fdSteel)" />
        <text x="32" y="28" text-anchor="middle" font-family="monospace" font-size="7.5" font-weight="700" fill="#131823">16MHz</text>
      </g>
    </svg>
  `,

  // 16. Copper-Wound Inductor (Toroidal)
  'inductor': () => `
    <svg viewBox="0 0 64 64" fill="none">
      <line x1="23" y1="45" x2="20" y2="57" stroke="url(#fdCopper)" stroke-width="2.3" stroke-linecap="round" />
      <line x1="41" y1="45" x2="44" y2="57" stroke="url(#fdCopper)" stroke-width="2.3" stroke-linecap="round" />
      <circle cx="32" cy="29" r="17" fill="none" stroke="#252E3D" stroke-width="9.5" />
      <circle cx="32" cy="29" r="17" fill="none" stroke="#536075" stroke-width="1.2" />
      <g stroke="url(#fdCopper)" stroke-width="2.8" stroke-linecap="round">
        <line x1="32" y1="7" x2="32" y2="17" />
        <line x1="42" y1="10" x2="38" y2="19" />
        <line x1="50" y1="17" x2="42" y2="23" />
        <line x1="54" y1="28" x2="44" y2="29" />
        <line x1="50" y1="40" x2="42" y2="35" />
        <line x1="22" y1="10" x2="26" y2="19" />
        <line x1="14" y1="17" x2="22" y2="23" />
        <line x1="10" y1="28" x2="20" y2="29" />
        <line x1="14" y1="40" x2="22" y2="35" />
      </g>
    </svg>
  `,

  // 17. Potentiometer
  'potentiometer': () => `
    <svg viewBox="0 0 64 64" fill="none">
      <rect x="20" y="45" width="4" height="12" rx="1" fill="url(#fdSilver)" />
      <rect x="30" y="45" width="4" height="12" rx="1" fill="url(#fdSilver)" />
      <rect x="40" y="45" width="4" height="12" rx="1" fill="url(#fdSilver)" />
      <circle cx="32" cy="29" r="18" fill="url(#fdSteel)" stroke="#C9CED6" stroke-opacity="0.5" stroke-width="1.3" />
      <circle cx="32" cy="29" r="11.5" fill="url(#fdDarkBody)" stroke="#3DC8FF" stroke-opacity="0.7" stroke-width="1.4" />
      <line x1="32" y1="29" x2="39" y2="21" stroke="#FF6A13" stroke-width="2.4" stroke-linecap="round" />
      <circle cx="32" cy="29" r="3" fill="url(#fdSilver)" />
    </svg>
  `,

  // 18. Tactile Push Button
  'tactile-switch': () => `
    <svg viewBox="0 0 64 64" fill="none">
      <polyline points="16,20 9,20 9,24" stroke="url(#fdSilver)" stroke-width="2.5" stroke-linecap="round" />
      <polyline points="16,44 9,44 9,40" stroke="url(#fdSilver)" stroke-width="2.5" stroke-linecap="round" />
      <polyline points="48,20 55,20 55,24" stroke="url(#fdSilver)" stroke-width="2.5" stroke-linecap="round" />
      <polyline points="48,44 55,44 55,40" stroke="url(#fdSilver)" stroke-width="2.5" stroke-linecap="round" />
      <rect x="16" y="16" width="32" height="32" rx="4" fill="url(#fdSilver)" stroke="#18202C" stroke-width="1.3" />
      <rect x="20" y="20" width="24" height="24" rx="2" fill="#18202E" />
      <circle cx="20" cy="20" r="1.8" fill="#07090D" />
      <circle cx="44" cy="20" r="1.8" fill="#07090D" />
      <circle cx="20" cy="44" r="1.8" fill="#07090D" />
      <circle cx="44" cy="44" r="1.8" fill="#07090D" />
      <circle cx="32" cy="32" r="9.5" fill="url(#fdDarkBody)" stroke="#FF6A13" stroke-width="1.5" />
      <path d="M27 27 A7 7 0 0 1 36 26" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="1.2" stroke-linecap="round" />
    </svg>
  `,

  // 19. Pin Header Strip
  'pin-header': () => `
    <svg viewBox="0 0 64 64" fill="none">
      <g transform="rotate(-18 32 32)">
        <rect x="16" y="12" width="3.8" height="38" rx="1" fill="url(#fdGold)" />
        <rect x="25" y="12" width="3.8" height="38" rx="1" fill="url(#fdGold)" />
        <rect x="34" y="12" width="3.8" height="38" rx="1" fill="url(#fdGold)" />
        <rect x="43" y="12" width="3.8" height="38" rx="1" fill="url(#fdGold)" />
        <rect x="11" y="26" width="41" height="11" rx="2" fill="url(#fdDarkBody)" stroke="#626D82" stroke-width="1.1" />
        <line x1="13" y1="28.5" x2="50" y2="28.5" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="1" />
      </g>
    </svg>
  `,

  // 20. Microcontroller Board
  'mcu-board': () => `
    <svg viewBox="0 0 64 64" fill="none">
      <g transform="rotate(12 32 32)">
        <rect x="16" y="9" width="32" height="46" rx="4" fill="#111C2D" stroke="#3DC8FF" stroke-opacity="0.65" stroke-width="1.3" />
        <rect x="25" y="5" width="14" height="8" rx="1.5" fill="url(#fdSilver)" stroke="#18202C" stroke-width="1" />
        <rect x="25" y="24" width="14" height="14" rx="2" fill="url(#fdDarkBody)" stroke="#9AA5B8" stroke-width="1" />
        <path d="M20 20 L25 26 M44 20 L39 26 M20 44 L25 38 M44 44 L39 38" stroke="url(#fdCopper)" stroke-width="1.3" stroke-linecap="round" />
        <circle cx="20" cy="14" r="1.5" fill="#FF6A13" />
        <circle cx="44" cy="14" r="1.5" fill="#3DC8FF" />
        <circle cx="20" cy="50" r="1.5" fill="url(#fdGold)" />
        <circle cx="44" cy="50" r="1.5" fill="url(#fdGold)" />
      </g>
    </svg>
  `
};

const DESKTOP_LAYOUT = [
  { type: 'spur-gear', layer: 'near', xPct: 7, yPct: 22, size: 52 },
  { type: 'dip-ic', layer: 'mid', xPct: 16, yPct: 68, size: 38 },
  { type: 'resistor', layer: 'far', xPct: 22, yPct: 18, size: 26 },
  { type: 'hex-nut', layer: 'near', xPct: 29, yPct: 80, size: 46 },
  { type: 'led', layer: 'mid', xPct: 35, yPct: 30, size: 34 },
  { type: 'coil-spring', layer: 'far', xPct: 41, yPct: 58, size: 24 },
  { type: 'ball-bearing', layer: 'near', xPct: 47, yPct: 20, size: 56 },
  { type: 'inductor', layer: 'mid', xPct: 53, yPct: 74, size: 40 },
  { type: 'flat-washer', layer: 'far', xPct: 58, yPct: 38, size: 19 },
  { type: 'mcu-board', layer: 'near', xPct: 65, yPct: 82, size: 52 },
  { type: 'ceramic-cap', layer: 'mid', xPct: 71, yPct: 22, size: 32 },
  { type: 'diode', layer: 'far', xPct: 77, yPct: 54, size: 24 },
  { type: 'tactile-switch', layer: 'near', xPct: 83, yPct: 74, size: 48 },
  { type: 'hex-bolt', layer: 'mid', xPct: 89, yPct: 26, size: 38 },
  { type: 'crystal', layer: 'far', xPct: 93, yPct: 62, size: 24 },
  { type: 'electrolytic-cap', layer: 'mid', xPct: 11, yPct: 46, size: 34 },
  { type: 'phillips-screw', layer: 'far', xPct: 25, yPct: 44, size: 25 },
  { type: 'potentiometer', layer: 'near', xPct: 44, yPct: 85, size: 46 },
  { type: 'transistor-to92', layer: 'far', xPct: 62, yPct: 15, size: 18 },
  { type: 'pin-header', layer: 'mid', xPct: 74, yPct: 38, size: 36 },
  // 4 additional parts across layers for full 24-piece desktop density
  { type: 'spur-gear', layer: 'mid', xPct: 86, yPct: 46, size: 38 },
  { type: 'hex-nut', layer: 'far', xPct: 4, yPct: 76, size: 24 },
  { type: 'resistor', layer: 'near', xPct: 55, yPct: 48, size: 44 },
  { type: 'led', layer: 'near', xPct: 94, yPct: 84, size: 44 }
];

const MOBILE_LAYOUT = [
  { type: 'spur-gear', layer: 'near', xPct: 10, yPct: 18, size: 44 },
  { type: 'resistor', layer: 'far', xPct: 30, yPct: 14, size: 24 },
  { type: 'ball-bearing', layer: 'mid', xPct: 74, yPct: 16, size: 36 },
  { type: 'led', layer: 'mid', xPct: 88, yPct: 34, size: 32 },
  { type: 'hex-nut', layer: 'near', xPct: 14, yPct: 56, size: 42 },
  { type: 'inductor', layer: 'mid', xPct: 54, yPct: 48, size: 34 },
  { type: 'dip-ic', layer: 'far', xPct: 82, yPct: 62, size: 24 },
  { type: 'tactile-switch', layer: 'mid', xPct: 26, yPct: 82, size: 36 },
  { type: 'hex-bolt', layer: 'far', xPct: 62, yPct: 78, size: 25 },
  { type: 'mcu-board', layer: 'near', xPct: 86, yPct: 86, size: 44 }
];

/**
 * Interactive Mechanical & Electronic Floating Debris Field scoped strictly inside #site-footer.
 */
export function initFooterDebris(lenis) {
  const footer = document.getElementById('site-footer');
  if (!footer) return () => {};

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const field = document.createElement('div');
  field.id = 'footer-debris-field';
  field.className = 'footer-debris-field';
  field.setAttribute('aria-hidden', 'true');
  footer.prepend(field);

  let parts = [];
  let isFooterVisible = false;
  let hasDropped = false;
  let firstBounceTickPlayed = false;
  let isMobileMode = window.innerWidth < 768;
  let lastScrollY = window.scrollY;
  let lastScrollImpulseAt = 0;
  let tickerActive = false;

  // Cursor / tap state in footer-local pixel coordinates
  const pointer = { x: -9999, y: -9999, active: false };

  function buildParts() {
    field.innerHTML = SHARED_DEFS_SVG;
    isMobileMode = window.innerWidth < 768;
    const layout = isMobileMode ? MOBILE_LAYOUT : DESKTOP_LAYOUT;
    const fw = Math.max(320, footer.clientWidth);
    const fh = Math.max(360, footer.clientHeight);

    parts = layout.map((cfg, idx) => {
      const el = document.createElement('div');
      el.className = `debris-item debris-layer-${cfg.layer}`;
      el.dataset.partType = cfg.type;
      el.style.width = `${cfg.size}px`;
      el.style.height = `${cfg.size}px`;
      el.innerHTML = PART_SVGS[cfg.type](idx);
      field.appendChild(el);

      const baseOpacity =
        cfg.layer === 'far'
          ? 0.35 + ((idx * 37) % 15) / 100
          : cfg.layer === 'mid'
            ? 0.7 + ((idx * 23) % 10) / 100
            : 0.92;

      const speedMult = cfg.layer === 'far' ? 0.55 : cfg.layer === 'mid' ? 1.0 : 1.4;
      const baseX = Math.max(8, Math.min(fw - cfg.size - 8, (cfg.xPct / 100) * fw - cfg.size / 2));
      const baseY = Math.max(12, Math.min(fh - cfg.size - 12, (cfg.yPct / 100) * fh - cfg.size / 2));

      const isGear = cfg.type === 'spur-gear';
      const initialRot = ((idx * 47) % 360) - 180;

      const part = {
        el,
        type: cfg.type,
        layer: cfg.layer,
        size: cfg.size,
        baseX,
        baseY,
        baseOpacity,
        speedMult,
        phaseX: idx * 1.17,
        phaseY: idx * 0.83,
        freqX: 0.36 + (idx % 5) * 0.08,
        freqY: 0.31 + ((idx + 2) % 4) * 0.09,
        ampX: (10 + (idx % 4) * 4) * speedMult,
        ampY: (8 + ((idx + 1) % 4) * 3.5) * speedMult,
        rot: initialRot,
        rotVel: isGear ? (idx % 2 === 0 ? 22 : -18) : ((idx % 2 === 0 ? 1 : -1) * (4 + (idx % 5) * 2.2)),
        // Entry drop state (starts above footer top until first viewport entry)
        dropOffsetY: prefersReduced || hasDropped ? 0 : -(baseY + cfg.size + 40 + (idx % 5) * 28),
        dropVy: 0,
        bouncesLeft: prefersReduced || hasDropped ? 0 : 2 + (idx % 2), // 2-3 bounces
        dropSettled: prefersReduced || hasDropped,
        opacity: prefersReduced || hasDropped ? baseOpacity : 0,
        // Elastic scroll impulse & pointer repulsion offsets
        imp: { x: 0, y: 0, rot: 0 },
        repel: { x: 0, y: 0 }
      };

      el.style.opacity = String(part.opacity);
      el.style.transform = `translate3d(${(part.baseX).toFixed(1)}px, ${(part.baseY + part.dropOffsetY).toFixed(1)}px, 0) rotate(${part.rot.toFixed(1)}deg)`;
      return part;
    });
  }

  buildParts();

  function recomputeBounds() {
    const nowMobile = window.innerWidth < 768;
    if (nowMobile !== isMobileMode) {
      buildParts();
      return;
    }
    const fw = Math.max(320, footer.clientWidth);
    const fh = Math.max(360, footer.clientHeight);
    const layout = isMobileMode ? MOBILE_LAYOUT : DESKTOP_LAYOUT;
    parts.forEach((p, idx) => {
      const cfg = layout[idx];
      if (!cfg) return;
      p.baseX = Math.max(8, Math.min(fw - p.size - 8, (cfg.xPct / 100) * fw - p.size / 2));
      p.baseY = Math.max(12, Math.min(fh - p.size - 12, (cfg.yPct / 100) * fh - p.size / 2));
      if (prefersReduced) {
        p.el.style.transform = `translate3d(${p.baseX.toFixed(1)}px, ${p.baseY.toFixed(1)}px, 0) rotate(${p.rot.toFixed(1)}deg)`;
      }
    });
  }

  // Shared GSAP ticker loop (paused when footer off-screen, tab hidden, or reduced-motion)
  function tick(time, deltaMs) {
    if (!isFooterVisible || document.hidden || prefersReduced) return;
    const dt = Math.min(0.05, Math.max(0.004, deltaMs / 1000));
    const fw = footer.clientWidth;
    const fh = footer.clientHeight;

    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];

      // 1. Entry Drop with 2-3 gravity bounces against invisible floor boundary
      if (!p.dropSettled) {
        p.opacity = Math.min(p.baseOpacity, p.opacity + dt * 2.8);
        p.el.style.opacity = p.opacity.toFixed(2);

        p.dropVy += 1180 * dt; // Gravity acceleration
        p.dropOffsetY += p.dropVy * dt;

        // Invisible floor boundary (slightly lower than target anchor for bounce room)
        const floorOffset = Math.min(36, Math.max(8, fh - p.baseY - p.size - 8));
        if (p.dropOffsetY >= floorOffset) {
          p.dropOffsetY = floorOffset;
          if (!firstBounceTickPlayed) {
            firstBounceTickPlayed = true;
            if (soundEngine.enabled && !document.hidden) {
              soundEngine.playFlipTick();
            }
          }
          if (p.bouncesLeft > 0) {
            p.bouncesLeft -= 1;
            p.dropVy = -Math.abs(p.dropVy) * 0.48;
          } else {
            p.dropVy = 0;
            p.dropSettled = true;
            gsap.to(p, { dropOffsetY: 0, duration: 0.7, ease: 'elastic.out(1, 0.55)' });
          }
        }
      }

      // 2. Idle sinusoidal drift & rotation (gears spin continuously)
      const driftX = Math.sin(time * p.freqX + p.phaseX) * p.ampX;
      const driftY = Math.cos(time * p.freqY + p.phaseY) * p.ampY;
      p.rot = (p.rot + p.rotVel * dt) % 360;

      // 3. Mouse repulsion within 120px radius
      let targetRepelX = 0;
      let targetRepelY = 0;
      if (pointer.active) {
        const cx = p.baseX + driftX + p.imp.x + p.size * 0.5;
        const cy = p.baseY + p.dropOffsetY + driftY + p.imp.y + p.size * 0.5;
        const dx = cx - pointer.x;
        const dy = cy - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.5 && dist < 120) {
          const strength = (1 - dist / 120) * 46 * p.speedMult;
          targetRepelX = (dx / dist) * strength;
          targetRepelY = (dy / dist) * strength;
        }
      }
      p.repel.x += (targetRepelX - p.repel.x) * 0.16;
      p.repel.y += (targetRepelY - p.repel.y) * 0.16;

      // Clamp strictly within footer boundaries so nothing clips or causes overflow
      const finalX = Math.max(4, Math.min(fw - p.size - 4, p.baseX + driftX + p.imp.x + p.repel.x));
      const finalY = p.dropSettled
        ? Math.max(4, Math.min(fh - p.size - 4, p.baseY + p.dropOffsetY + driftY + p.imp.y + p.repel.y))
        : p.baseY + p.dropOffsetY;
      const finalRot = p.rot + p.imp.rot;

      p.el.style.transform = `translate3d(${finalX.toFixed(1)}px, ${finalY.toFixed(1)}px, 0) rotate(${finalRot.toFixed(1)}deg)`;
    }
  }

  function startTicker() {
    if (prefersReduced || tickerActive) return;
    tickerActive = true;
    gsap.ticker.add(tick);
  }

  function stopTicker() {
    if (!tickerActive) return;
    tickerActive = false;
    gsap.ticker.remove(tick);
  }

  // Scroll impulse handler (elastic jump & spin, settling via GSAP elastic.out)
  function applyScrollImpulse(velocity) {
    if (prefersReduced || !isFooterVisible || !hasDropped) return;
    const now = performance.now();
    if (now - lastScrollImpulseAt < 90) return;
    lastScrollImpulseAt = now;

    const clamped = Math.max(-42, Math.min(42, velocity));
    if (Math.abs(clamped) < 1.2) return;

    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      const jumpY = -clamped * 0.85 * p.speedMult;
      const jumpX = (i % 2 === 0 ? 1 : -1) * Math.min(18, Math.abs(clamped) * 0.35) * p.speedMult;
      const spin = (i % 2 === 0 ? 1 : -1) * Math.min(45, Math.abs(clamped) * 1.1);

      p.imp.y = Math.max(-48, Math.min(48, p.imp.y + jumpY));
      p.imp.x = Math.max(-28, Math.min(28, p.imp.x + jumpX));
      p.imp.rot += spin;

      gsap.to(p.imp, {
        x: 0,
        y: 0,
        rot: 0,
        duration: 1.15,
        ease: 'elastic.out(1, 0.44)',
        overwrite: true
      });
    }
  }

  const onWindowScroll = () => {
    const curY = window.scrollY;
    const delta = curY - lastScrollY;
    lastScrollY = curY;
    applyScrollImpulse(delta);
  };
  window.addEventListener('scroll', onWindowScroll, { passive: true });

  const onLenisScroll = ({ velocity }) => {
    if (typeof velocity === 'number') applyScrollImpulse(velocity * 1.2);
  };
  lenis?.on?.('scroll', onLenisScroll);

  // Mouse & Touch interaction
  const onPointerMove = (e) => {
    if (!isFooterVisible || prefersReduced) return;
    const rect = footer.getBoundingClientRect();
    if (e.clientY >= rect.top && e.clientY <= rect.bottom && e.clientX >= rect.left && e.clientX <= rect.right) {
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    } else {
      pointer.active = false;
    }
  };

  const onPointerLeave = () => {
    pointer.active = false;
  };

  const onTouchTap = (e) => {
    if (!isFooterVisible || prefersReduced) return;
    const touch = e.touches?.[0] || e;
    const rect = footer.getBoundingClientRect();
    const tapX = touch.clientX - rect.left;
    const tapY = touch.clientY - rect.top;

    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      const cx = p.baseX + p.size * 0.5;
      const cy = p.baseY + p.size * 0.5;
      const dx = cx - tapX;
      const dy = cy - tapY;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.5 && dist < 150) {
        const push = (1 - dist / 150) * 56 * p.speedMult;
        p.imp.x += (dx / dist) * push;
        p.imp.y += (dy / dist) * push;
        p.imp.rot += (i % 2 === 0 ? 1 : -1) * 32;
        gsap.to(p.imp, {
          x: 0,
          y: 0,
          rot: 0,
          duration: 1.05,
          ease: 'elastic.out(1, 0.42)',
          overwrite: true
        });
      }
    }
  };

  window.addEventListener('mousemove', onPointerMove, { passive: true });
  footer.addEventListener('mouseleave', onPointerLeave, { passive: true });
  footer.addEventListener('touchstart', onTouchTap, { passive: true });

  // IntersectionObserver + Visibility pause
  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      isFooterVisible = Boolean(entry && entry.isIntersecting);
      if (isFooterVisible) {
        if (!hasDropped) {
          hasDropped = true;
          if (prefersReduced) {
            parts.forEach((p) => {
              p.dropOffsetY = 0;
              p.opacity = p.baseOpacity;
              p.el.style.opacity = String(p.baseOpacity);
            });
          }
        }
        startTicker();
      } else {
        pointer.active = false;
        stopTicker();
      }
    },
    { threshold: 0.05 }
  );
  observer.observe(footer);

  const onVisibilityChange = () => {
    if (document.hidden) {
      stopTicker();
    } else if (isFooterVisible) {
      startTicker();
    }
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  const onResize = () => recomputeBounds();
  window.addEventListener('resize', onResize);

  return () => {
    stopTicker();
    observer.disconnect();
    window.removeEventListener('scroll', onWindowScroll);
    lenis?.off?.('scroll', onLenisScroll);
    window.removeEventListener('mousemove', onPointerMove);
    footer.removeEventListener('mouseleave', onPointerLeave);
    footer.removeEventListener('touchstart', onTouchTap);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('resize', onResize);
    parts.forEach((p) => gsap.killTweensOf([p, p.imp]));
    field.remove();
  };
}
