/**
 * AgroDost 2.0 - Self-Contained Art-Directed Agricultural Visual Assets
 * Inline SVG data-URI illustrations engineered for zero latency, offline PWA reliability,
 * and exact brand palette harmony (#123D2A, #176B45, #66B84A, #B5D957, #FFD166, #78C8E8).
 */

function toSvgDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export const HERO_FARMLAND_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 620" fill="none">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="1200" y2="620" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0E3323"/>
      <stop offset="48%" stop-color="#176B45"/>
      <stop offset="82%" stop-color="#4A9B4F"/>
      <stop offset="100%" stop-color="#B5D957"/>
    </linearGradient>
    <radialGradient id="sunGlow" cx="0.82" cy="0.22" r="0.42">
      <stop offset="0%" stop-color="#FFE699" stop-opacity="0.95"/>
      <stop offset="35%" stop-color="#FFD166" stop-opacity="0.42"/>
      <stop offset="100%" stop-color="#FFD166" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="hillBack" x1="0" y1="220" x2="1200" y2="520" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#165738"/>
      <stop offset="100%" stop-color="#2D8651"/>
    </linearGradient>
    <linearGradient id="hillMid" x1="0" y1="300" x2="1200" y2="620" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#1F7A49"/>
      <stop offset="100%" stop-color="#66B84A"/>
    </linearGradient>
    <linearGradient id="hillFront" x1="0" y1="380" x2="1200" y2="620" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#123D2A"/>
      <stop offset="60%" stop-color="#1B5D3C"/>
      <stop offset="100%" stop-color="#3C8D47"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="620" fill="url(#sky)"/>
  <rect width="1200" height="620" fill="url(#sunGlow)"/>
  <circle cx="980" cy="132" r="54" fill="#FFF2BF" fill-opacity="0.92"/>
  <circle cx="980" cy="132" r="88" fill="#FFD166" fill-opacity="0.22"/>
  <!-- Soft morning clouds -->
  <ellipse cx="740" cy="110" rx="95" ry="18" fill="#FFFFFF" fill-opacity="0.14"/>
  <ellipse cx="830" cy="120" rx="70" ry="14" fill="#FFFFFF" fill-opacity="0.1"/>
  <ellipse cx="320" cy="95" rx="110" ry="16" fill="#FFFFFF" fill-opacity="0.08"/>
  <!-- Distant rolling hills -->
  <path d="M0 325 C210 250, 410 270, 620 315 C840 360, 1020 265, 1200 290 L1200 620 L0 620 Z" fill="url(#hillBack)"/>
  <!-- Terraced crop bands -->
  <path d="M0 375 C260 320, 480 390, 760 345 C960 315, 1080 345, 1200 330 L1200 620 L0 620 Z" fill="url(#hillMid)"/>
  <!-- Golden wheat sun-kissed terrace -->
  <path d="M460 388 C680 340, 930 355, 1200 372 L1200 468 C940 442, 680 426, 460 445 Z" fill="#B5D957" fill-opacity="0.45"/>
  <!-- Furrow contour lines -->
  <path d="M0 432 C310 380, 620 425, 1200 395" stroke="#B5D957" stroke-opacity="0.34" stroke-width="3" fill="none"/>
  <path d="M0 468 C340 412, 670 462, 1200 434" stroke="#E6F0DF" stroke-opacity="0.24" stroke-width="2.5" fill="none"/>
  <path d="M0 506 C360 455, 720 502, 1200 478" stroke="#B5D957" stroke-opacity="0.28" stroke-width="2.5" fill="none"/>
  <!-- Foreground deep agricultural hill -->
  <path d="M0 472 C240 438, 490 502, 820 520 C1010 530, 1120 495, 1200 484 L1200 620 L0 620 Z" fill="url(#hillFront)"/>
  <!-- Stylized crop rows foreground -->
  <path d="M120 620 Q360 545 640 538" stroke="#66B84A" stroke-opacity="0.45" stroke-width="4" fill="none"/>
  <path d="M320 620 Q560 558 840 545" stroke="#B5D957" stroke-opacity="0.35" stroke-width="3.5" fill="none"/>
  <path d="M560 620 Q780 568 1060 542" stroke="#66B84A" stroke-opacity="0.4" stroke-width="4" fill="none"/>
  <!-- Farm barn silhouette & trees on far ridge -->
  <g fill="#123D2A" fill-opacity="0.72">
    <path d="M845 338 L875 318 L905 338 L905 362 L845 362 Z"/>
    <rect x="868" y="346" width="14" height="16" fill="#FFD166" fill-opacity="0.65"/>
    <circle cx="928" cy="340" r="14"/>
    <circle cx="944" cy="344" r="11"/>
    <rect x="926" y="350" width="4" height="14"/>
  </g>
</svg>
`);

export const CROP_FIELDS_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" fill="none">
  <defs>
    <linearGradient id="cbg" x1="0" y1="0" x2="800" y2="500" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#176B45"/>
      <stop offset="55%" stop-color="#66B84A"/>
      <stop offset="100%" stop-color="#D7EC9B"/>
    </linearGradient>
  </defs>
  <rect width="800" height="500" fill="url(#cbg)"/>
  <circle cx="670" cy="95" r="52" fill="#FFD166" fill-opacity="0.88"/>
  <path d="M0 280 Q240 220 480 275 T800 245 L800 500 L0 500 Z" fill="#123D2A" fill-opacity="0.35"/>
  <path d="M0 330 Q260 280 520 340 T800 315 L800 500 L0 500 Z" fill="#123D2A" fill-opacity="0.68"/>
  <!-- Golden wheat stalks -->
  <g stroke="#FFD166" stroke-width="4" stroke-linecap="round" opacity="0.9">
    <path d="M160 500 Q175 380 210 265"/>
    <path d="M220 500 Q235 370 275 245"/>
    <path d="M285 500 Q295 390 330 280"/>
    <path d="M510 500 Q500 385 465 270"/>
    <path d="M575 500 Q560 370 525 250"/>
    <path d="M635 500 Q625 390 595 290"/>
  </g>
  <g fill="#B5D957" opacity="0.85">
    <ellipse cx="212" cy="258" rx="14" ry="7" transform="rotate(-35 212 258)"/>
    <ellipse cx="277" cy="238" rx="16" ry="7" transform="rotate(-35 277 238)"/>
    <ellipse cx="332" cy="272" rx="14" ry="6" transform="rotate(-30 332 272)"/>
    <ellipse cx="462" cy="264" rx="14" ry="6" transform="rotate(30 462 264)"/>
    <ellipse cx="523" cy="242" rx="16" ry="7" transform="rotate(35 523 242)"/>
  </g>
</svg>
`);

export const ORGANIC_SOIL_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" fill="none">
  <defs>
    <linearGradient id="obg" x1="0" y1="0" x2="800" y2="500" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#123D2A"/>
      <stop offset="60%" stop-color="#1E6A44"/>
      <stop offset="100%" stop-color="#4A9B4F"/>
    </linearGradient>
  </defs>
  <rect width="800" height="500" fill="url(#obg)"/>
  <!-- Rich soil mound -->
  <path d="M0 365 C180 305, 620 305, 800 365 L800 500 L0 500 Z" fill="#3B2A1E"/>
  <path d="M0 398 C220 350, 580 350, 800 398 L800 500 L0 500 Z" fill="#2A1D14"/>
  <!-- Sprouting healthy seedlings -->
  <g stroke="#B5D957" stroke-width="6" stroke-linecap="round">
    <path d="M400 350 L400 185"/>
    <path d="M240 365 L240 250"/>
    <path d="M560 365 L560 245"/>
  </g>
  <path d="M400 220 C340 165, 290 185, 305 235 C330 250, 375 245, 400 220 Z" fill="#66B84A"/>
  <path d="M400 200 C465 140, 520 165, 502 220 C475 235, 428 228, 400 200 Z" fill="#B5D957"/>
  <path d="M240 270 C200 230, 165 245, 178 282 C198 292, 224 286, 240 270 Z" fill="#8BCF72"/>
  <path d="M240 260 C282 225, 315 242, 302 276 C282 286, 256 278, 240 260 Z" fill="#66B84A"/>
  <path d="M560 268 C520 228, 488 242, 500 278 C520 288, 545 282, 560 268 Z" fill="#B5D957"/>
  <path d="M560 258 C602 222, 636 240, 622 274 C602 284, 576 276, 560 258 Z" fill="#66B84A"/>
  <!-- Water droplets -->
  <circle cx="345" cy="140" r="8" fill="#78C8E8" fill-opacity="0.75"/>
  <circle cx="468" cy="122" r="6" fill="#78C8E8" fill-opacity="0.6"/>
</svg>
`);

export const SMART_FARM_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" fill="none">
  <defs>
    <linearGradient id="sbg" x1="0" y1="0" x2="800" y2="500" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#10493B"/>
      <stop offset="55%" stop-color="#176B45"/>
      <stop offset="100%" stop-color="#78C8E8"/>
    </linearGradient>
  </defs>
  <rect width="800" height="500" fill="url(#sbg)"/>
  <circle cx="140" cy="105" r="46" fill="#FFD166" fill-opacity="0.88"/>
  <path d="M0 295 C230 245, 520 310, 800 255 L800 500 L0 500 Z" fill="#123D2A"/>
  <path d="M0 345 C260 305, 520 370, 800 325 L800 500 L0 500 Z" fill="#176B45"/>
  <!-- Drip irrigation geometric rows -->
  <path d="M40 480 L280 340" stroke="#78C8E8" stroke-width="3.5" stroke-dasharray="10 8" opacity="0.85"/>
  <path d="M220 495 L420 350" stroke="#78C8E8" stroke-width="3.5" stroke-dasharray="10 8" opacity="0.85"/>
  <path d="M420 495 L575 352" stroke="#78C8E8" stroke-width="3.5" stroke-dasharray="10 8" opacity="0.85"/>
  <path d="M610 490 L735 342" stroke="#78C8E8" stroke-width="3.5" stroke-dasharray="10 8" opacity="0.85"/>
  <!-- Crop canopy dots along rows -->
  <g fill="#B5D957">
    <circle cx="150" cy="415" r="14"/>
    <circle cx="215" cy="378" r="11"/>
    <circle cx="315" cy="424" r="14"/>
    <circle cx="370" cy="386" r="11"/>
    <circle cx="495" cy="425" r="14"/>
    <circle cx="536" cy="386" r="11"/>
    <circle cx="670" cy="418" r="14"/>
  </g>
</svg>
`);

export const VISUAL_ASSETS = {
  heroFarmland: HERO_FARMLAND_ART,
  cropFields: CROP_FIELDS_ART,
  organicSoil: ORGANIC_SOIL_ART,
  smartFarm: SMART_FARM_ART,
} as const;
