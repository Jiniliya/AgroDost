/**
 * AgroDost - High-Fidelity SVG Illustrations for Soils & Crops
 * Provides guaranteed, responsive, crisp pictorial representations.
 */

import React from 'react';

interface SoilVisualProps {
  soilId: string;
  className?: string;
}

export const SoilVisual: React.FC<SoilVisualProps> = ({ soilId, className = 'w-full h-44' }) => {
  switch (soilId) {
    case 'soil-alluvial':
      return (
        <svg viewBox="0 0 400 240" className={`${className} rounded-lg overflow-hidden shadow-xs`} aria-label="Alluvial Soil Layer Illustration">
          <defs>
            <linearGradient id="alluvialTop" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#785c37" />
              <stop offset="100%" stopColor="#967b52" />
            </linearGradient>
            <linearGradient id="alluvialSub" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#967b52" />
              <stop offset="100%" stopColor="#c2ab87" />
            </linearGradient>
            <pattern id="soilGrain1" width="12" height="12" patternUnits="userSpaceOnUse">
              <circle cx="3" cy="3" r="1" fill="#4d371d" opacity="0.3" />
              <circle cx="8" cy="8" r="1.5" fill="#5c4224" opacity="0.25" />
            </pattern>
          </defs>
          {/* Sky / Air */}
          <rect x="0" y="0" width="400" height="40" fill="#f4fbf7" />
          {/* Surface Grass & Sprout */}
          <path d="M0 40 Q 50 36, 100 40 T 200 38 T 300 41 T 400 39 L 400 240 L 0 240 Z" fill="url(#alluvialTop)" />
          {/* Subsoil Horizon */}
          <path d="M0 120 Q 80 115, 180 125 T 320 118 T 400 122 L 400 240 L 0 240 Z" fill="url(#alluvialSub)" />
          {/* Fine texture overlay */}
          <rect x="0" y="40" width="400" height="200" fill="url(#soilGrain1)" />
          {/* Growing Crop Roots */}
          <path d="M 200 40 Q 195 80, 190 130 T 185 170" stroke="#fff1d6" strokeWidth="2.5" fill="none" opacity="0.8" />
          <path d="M 195 70 Q 165 90, 150 110" stroke="#fff1d6" strokeWidth="1.5" fill="none" opacity="0.7" />
          <path d="M 192 100 Q 225 120, 240 145" stroke="#fff1d6" strokeWidth="1.5" fill="none" opacity="0.7" />
          {/* Green Plant Sprout */}
          <path d="M 200 40 Q 200 15, 185 10 Q 195 25, 200 40 Z" fill="#15803d" />
          <path d="M 200 40 Q 205 10, 220 8 Q 210 24, 200 40 Z" fill="#22c55e" />
          {/* Horizon Labels */}
          <text x="14" y="65" fill="#fef3c7" fontSize="11" fontWeight="bold" fontFamily="sans-serif">A-Horizon (Humus Topsoil)</text>
          <text x="14" y="145" fill="#451a03" fontSize="11" fontWeight="bold" fontFamily="sans-serif">B-Horizon (Silt & Fine Clay)</text>
        </svg>
      );

    case 'soil-black':
      return (
        <svg viewBox="0 0 400 240" className={`${className} rounded-lg overflow-hidden shadow-xs`} aria-label="Black Cotton Soil Illustration">
          <defs>
            <linearGradient id="blackTop" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1c1917" />
              <stop offset="100%" stopColor="#292524" />
            </linearGradient>
            <linearGradient id="blackSub" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#292524" />
              <stop offset="100%" stopColor="#44403c" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="400" height="40" fill="#f5f5f4" />
          <rect x="0" y="40" width="400" height="90" fill="url(#blackTop)" />
          <rect x="0" y="130" width="400" height="110" fill="url(#blackSub)" />
          {/* Deep Fissures / Cracks characteristic of Regur */}
          <path d="M 70 40 L 80 85 L 75 120 L 85 160" stroke="#0c0a09" strokeWidth="3" fill="none" opacity="0.9" />
          <path d="M 280 40 L 270 90 L 285 135 L 275 175" stroke="#0c0a09" strokeWidth="3.5" fill="none" opacity="0.9" />
          <path d="M 180 50 L 195 100 L 188 140" stroke="#0c0a09" strokeWidth="2.5" fill="none" opacity="0.8" />
          {/* Deep Taproot */}
          <path d="M 150 40 Q 150 100, 152 180" stroke="#e7e5e4" strokeWidth="3" fill="none" opacity="0.85" />
          <path d="M 151 85 Q 120 110, 105 130" stroke="#e7e5e4" strokeWidth="1.5" fill="none" opacity="0.75" />
          <path d="M 151 115 Q 175 135, 195 155" stroke="#e7e5e4" strokeWidth="1.5" fill="none" opacity="0.75" />
          {/* Cotton seedling */}
          <circle cx="150" cy="22" r="8" fill="#15803d" />
          <circle cx="158" cy="20" r="6" fill="#22c55e" />
          <path d="M 150 40 L 150 25" stroke="#15803d" strokeWidth="3" />
          <text x="14" y="65" fill="#e7e5e4" fontSize="11" fontWeight="bold" fontFamily="sans-serif">Self-Ploughing Deep Black Clay</text>
          <text x="14" y="155" fill="#a8a29e" fontSize="11" fontWeight="bold" fontFamily="sans-serif">High Calcium Carbonate Matrix</text>
        </svg>
      );

    case 'soil-red-yellow':
      return (
        <svg viewBox="0 0 400 240" className={`${className} rounded-lg overflow-hidden shadow-xs`} aria-label="Red and Yellow Soil Illustration">
          <defs>
            <linearGradient id="redGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#991b1b" />
              <stop offset="50%" stopColor="#b45309" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="400" height="35" fill="#fffbeb" />
          <path d="M0 35 Q 100 32, 200 36 T 400 34 L 400 240 L 0 240 Z" fill="url(#redGrad)" />
          {/* Ferric nodules */}
          <circle cx="60" cy="80" r="5" fill="#7f1d1d" opacity="0.8" />
          <circle cx="140" cy="110" r="7" fill="#7f1d1d" opacity="0.7" />
          <circle cx="230" cy="90" r="6" fill="#7f1d1d" opacity="0.8" />
          <circle cx="320" cy="140" r="8" fill="#7f1d1d" opacity="0.75" />
          <circle cx="180" cy="170" r="10" fill="#92400e" opacity="0.7" />
          {/* Roots */}
          <path d="M 210 35 Q 205 90, 200 160" stroke="#fef08a" strokeWidth="2.5" fill="none" />
          <text x="14" y="60" fill="#fef2f2" fontSize="11" fontWeight="bold" fontFamily="sans-serif">Ferric Oxide Rich Horizon</text>
          <text x="14" y="160" fill="#451a03" fontSize="11" fontWeight="bold" fontFamily="sans-serif">Hydrated Yellow Subsoil</text>
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 400 240" className={`${className} rounded-lg overflow-hidden shadow-xs`} aria-label="Cultivated Agricultural Soil Layer">
          <defs>
            <linearGradient id="loamGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#57534e" />
              <stop offset="60%" stopColor="#78716c" />
              <stop offset="100%" stopColor="#a8a29e" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="400" height="35" fill="#f5f5f4" />
          <rect x="0" y="35" width="400" height="205" fill="url(#loamGrad)" />
          <circle cx="80" cy="80" r="4" fill="#292524" opacity="0.5" />
          <circle cx="190" cy="120" r="6" fill="#292524" opacity="0.4" />
          <circle cx="280" cy="90" r="5" fill="#292524" opacity="0.5" />
          <path d="M 200 35 Q 198 85, 195 150" stroke="#e7e5e4" strokeWidth="2.5" fill="none" />
          <text x="14" y="60" fill="#f5f5f4" fontSize="11" fontWeight="bold" fontFamily="sans-serif">Porous Crumb Agricultural Texture</text>
        </svg>
      );
  }
};

interface CropVisualProps {
  cropId: string;
  className?: string;
}

export const CropVisual: React.FC<CropVisualProps> = ({ cropId, className = 'w-full h-44' }) => {
  switch (cropId) {
    case 'crop-wheat':
      return (
        <svg viewBox="0 0 400 240" className={`${className} rounded-lg overflow-hidden shadow-xs bg-amber-50`} aria-label="Wheat Crop Illustration">
          <rect width="400" height="240" fill="#fefce8" />
          {/* Sky gradient background */}
          <path d="M0 0 L400 0 L400 160 L0 160 Z" fill="#fef9c3" opacity="0.6" />
          {/* Wheat Stalk 1 */}
          <path d="M 160 240 Q 165 130, 175 40" stroke="#ca8a04" strokeWidth="3.5" fill="none" />
          {/* Wheat Ear 1 Grains */}
          <g fill="#eab308" stroke="#a16207" strokeWidth="1">
            <ellipse cx="172" cy="50" rx="8" ry="4" transform="rotate(-25 172 50)" />
            <ellipse cx="182" cy="62" rx="8" ry="4" transform="rotate(25 182 62)" />
            <ellipse cx="170" cy="74" rx="8" ry="4" transform="rotate(-25 170 74)" />
            <ellipse cx="180" cy="86" rx="8" ry="4" transform="rotate(25 180 86)" />
            <ellipse cx="168" cy="98" rx="8" ry="4" transform="rotate(-25 168 98)" />
            <ellipse cx="178" cy="110" rx="8" ry="4" transform="rotate(25 178 110)" />
          </g>
          {/* Awns / Bristles */}
          <path d="M 172 45 L 160 15" stroke="#a16207" strokeWidth="1.2" />
          <path d="M 175 40 L 175 10" stroke="#a16207" strokeWidth="1.2" />
          <path d="M 180 42 L 195 12" stroke="#a16207" strokeWidth="1.2" />
          {/* Wheat Stalk 2 */}
          <path d="M 230 240 Q 225 140, 215 60" stroke="#ca8a04" strokeWidth="3.5" fill="none" />
          <g fill="#facc15" stroke="#a16207" strokeWidth="1">
            <ellipse cx="212" cy="70" rx="8" ry="4" transform="rotate(-25 212 70)" />
            <ellipse cx="222" cy="82" rx="8" ry="4" transform="rotate(25 222 82)" />
            <ellipse cx="210" cy="94" rx="8" ry="4" transform="rotate(-25 210 94)" />
            <ellipse cx="220" cy="106" rx="8" ry="4" transform="rotate(25 220 106)" />
          </g>
          <path d="M 215 60 L 210 30" stroke="#a16207" strokeWidth="1.2" />
          <path d="M 217 60 L 228 32" stroke="#a16207" strokeWidth="1.2" />
          <text x="14" y="222" fill="#854d0e" fontSize="12" fontWeight="bold" fontFamily="sans-serif">Golden Ripe Earhead (Spike)</text>
        </svg>
      );

    case 'crop-cotton':
      return (
        <svg viewBox="0 0 400 240" className={`${className} rounded-lg overflow-hidden shadow-xs bg-slate-50`} aria-label="Cotton Boll Crop Illustration">
          <rect width="400" height="240" fill="#f8fafc" />
          {/* Stems & Leaves */}
          <path d="M 200 240 Q 195 150, 190 90" stroke="#4d7c0f" strokeWidth="4" fill="none" />
          <path d="M 195 150 Q 150 130, 130 110" stroke="#4d7c0f" strokeWidth="3" fill="none" />
          <path d="M 193 120 Q 240 105, 260 85" stroke="#4d7c0f" strokeWidth="3" fill="none" />
          {/* Green Calyx / Bracts */}
          <path d="M 180 100 Q 190 115, 200 100 Q 190 85, 180 100 Z" fill="#65a30d" />
          {/* Fluffy White Cotton Boll 1 */}
          <g fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5">
            <circle cx="180" cy="80" r="16" />
            <circle cx="205" cy="80" r="16" />
            <circle cx="192" cy="65" r="18" />
            <circle cx="193" cy="90" r="14" />
          </g>
          {/* Calyx Bracts */}
          <path d="M 175 92 L 165 105 M 210 92 L 220 105 M 193 100 L 193 115" stroke="#365314" strokeWidth="2.5" />
          <text x="14" y="222" fill="#0f172a" fontSize="12" fontWeight="bold" fontFamily="sans-serif">Harvest-Ready White Fiber Boll</text>
        </svg>
      );

    case 'crop-tomato':
      return (
        <svg viewBox="0 0 400 240" className={`${className} rounded-lg overflow-hidden shadow-xs bg-rose-50`} aria-label="Tomato Crop Illustration">
          <rect width="400" height="240" fill="#fff1f2" />
          {/* Vine Stems */}
          <path d="M 200 240 Q 195 130, 200 50" stroke="#16a34a" strokeWidth="4.5" fill="none" />
          <path d="M 198 120 Q 150 110, 130 130" stroke="#16a34a" strokeWidth="3" fill="none" />
          <path d="M 200 80 Q 250 70, 270 90" stroke="#16a34a" strokeWidth="3" fill="none" />
          {/* Ripe Red Tomato */}
          <circle cx="130" cy="155" r="28" fill="#dc2626" />
          <ellipse cx="120" cy="145" rx="8" ry="12" fill="#ef4444" opacity="0.6" transform="rotate(-30 120 145)" />
          {/* Green Calyx Star */}
          <path d="M 130 127 L 122 120 M 130 127 L 138 120 M 130 127 L 118 132 M 130 127 L 142 132" stroke="#15803d" strokeWidth="2.5" />
          {/* Semi-Ripe Tomato */}
          <circle cx="270" cy="115" r="22" fill="#ea580c" />
          <ellipse cx="263" cy="107" rx="6" ry="9" fill="#f97316" opacity="0.6" />
          <path d="M 270 93 L 263 88 M 270 93 L 277 88" stroke="#15803d" strokeWidth="2" />
          <text x="14" y="222" fill="#991b1b" fontSize="12" fontWeight="bold" fontFamily="sans-serif">Vine Staked Fresh Horticultural Fruit</text>
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 400 240" className={`${className} rounded-lg overflow-hidden shadow-xs bg-emerald-50`} aria-label="Agronomic Crop Illustration">
          <rect width="400" height="240" fill="#ecfdf5" />
          <path d="M 180 240 Q 185 130, 200 50" stroke="#15803d" strokeWidth="4" fill="none" />
          <ellipse cx="200" cy="70" rx="25" ry="12" fill="#22c55e" transform="rotate(-35 200 70)" />
          <ellipse cx="190" cy="110" rx="30" ry="14" fill="#16a34a" transform="rotate(30 190 110)" />
          <ellipse cx="195" cy="150" rx="32" ry="15" fill="#15803d" transform="rotate(-25 195 150)" />
          <text x="14" y="222" fill="#14532d" fontSize="12" fontWeight="bold" fontFamily="sans-serif">Cultivated Commercial Agricultural Crop</text>
        </svg>
      );
  }
};
