export function HeroIllustration() {
  return (
    <div
      className="relative w-full max-w-[230px] sm:max-w-[260px] lg:max-w-[280px] mx-auto aspect-[4/2.6] flex items-center justify-center select-none"
      aria-hidden="true"
    >
      {/* Ambient glowing halo behind illustration */}
      <div className="absolute inset-4 rounded-full bg-gradient-to-tr from-[#6D4AFF]/20 via-[#8B5CF6]/15 to-[#22D3EE]/25 blur-3xl pointer-events-none" />

      <svg
        viewBox="0 0 480 350"
        className="relative z-10 w-full h-full drop-shadow-[0_18px_36px_rgba(109,74,255,0.22)]"
        fill="none"
      >
        <defs>
          {/* Glossy gradients */}
          <linearGradient id="ringPurple" x1="40" y1="60" x2="430" y2="310" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#6D4AFF" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#C4B5FD" stopOpacity="0.2" />
          </linearGradient>

          <linearGradient id="ringCyan" x1="420" y1="90" x2="70" y2="290" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#22D3EE" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.15" />
          </linearGradient>

          <radialGradient id="pedestalGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#6D4AFF" stopOpacity="0.32" />
            <stop offset="65%" stopColor="#22D3EE" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#22D3EE" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="mouthOuter" x1="120" y1="95" x2="360" y2="275" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDA4AF" />
            <stop offset="48%" stopColor="#FB7185" />
            <stop offset="100%" stopColor="#E11D48" />
          </linearGradient>

          <radialGradient id="mouthInner" cx="50%" cy="42%" r="60%">
            <stop offset="0%" stopColor="#881337" />
            <stop offset="60%" stopColor="#4C0519" />
            <stop offset="100%" stopColor="#2A0826" />
          </radialGradient>

          <linearGradient id="tongueGrad" x1="240" y1="185" x2="240" y2="275" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDA4AF" />
            <stop offset="100%" stopColor="#E11D48" />
          </linearGradient>

          <linearGradient id="teethGrad" x1="240" y1="120" x2="240" y2="178" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E0E7FF" />
          </linearGradient>

          <linearGradient id="shellGrad" x1="100" y1="70" x2="380" y2="290" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
            <stop offset="100%" stopColor="#EDE9FE" stopOpacity="0.88" />
          </linearGradient>

          <radialGradient id="lensGlass" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#ECFEFF" stopOpacity="0.72" />
            <stop offset="55%" stopColor="#22D3EE" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#6D4AFF" stopOpacity="0.34" />
          </radialGradient>

          <linearGradient id="lensRim" x1="220" y1="120" x2="355" y2="260" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#22D3EE" />
            <stop offset="55%" stopColor="#6D4AFF" />
            <stop offset="100%" stopColor="#0F0B3D" />
          </linearGradient>

          <linearGradient id="shieldGrad" x1="365" y1="72" x2="430" y2="155" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>

          <linearGradient id="toothBadgeGrad" x1="65" y1="215" x2="120" y2="290" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#DDD6FE" />
          </linearGradient>

          <filter id="softGlow" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Ground glow shadow */}
        <ellipse cx="240" cy="316" rx="165" ry="26" fill="url(#pedestalGlow)" />

        {/* Back orbiting light ring (hidden on small screens for crisp stacking) */}
        <g className="hidden sm:block animate-orbit-pulse">
          <ellipse
            cx="240"
            cy="195"
            rx="196"
            ry="74"
            transform="rotate(-14 240 195)"
            stroke="url(#ringPurple)"
            strokeWidth="2.5"
            strokeDasharray="10 6"
          />
          <ellipse
            cx="240"
            cy="195"
            rx="172"
            ry="58"
            transform="rotate(15 240 195)"
            stroke="url(#ringCyan)"
            strokeWidth="2"
          />
        </g>

        {/* Main 3D Glassy Disc Container framing the oral cavity */}
        <circle
          cx="240"
          cy="190"
          r="116"
          fill="url(#shellGrad)"
          stroke="#FFFFFF"
          strokeWidth="3"
        />
        <circle
          cx="240"
          cy="190"
          r="105"
          fill="#F5F3FF"
          stroke="#DDD6FE"
          strokeWidth="1.5"
        />

        {/* Friendly stylized open mouth / oral cavity */}
        <g>
          {/* Outer glossy lips */}
          <ellipse
            cx="240"
            cy="192"
            rx="84"
            ry="60"
            fill="url(#mouthOuter)"
          />
          {/* Lip top glossy sheen */}
          <ellipse
            cx="222"
            cy="144"
            rx="34"
            ry="8"
            fill="#FFFFFF"
            fillOpacity="0.45"
          />

          {/* Oral cavity interior */}
          <ellipse cx="240" cy="193" rx="68" ry="44" fill="url(#mouthInner)" />

          {/* Clip interior elements */}
          <clipPath id="oralClip">
            <ellipse cx="240" cy="193" rx="68" ry="44" />
          </clipPath>

          <g clipPath="url(#oralClip)">
            {/* Friendly upper pearly teeth row */}
            <path
              d="M174 148 H306 V169 C306 177 298 180 288 180 H192 C182 180 174 177 174 169 Z"
              fill="url(#teethGrad)"
            />
            {/* Gentle tooth dividers */}
            <line x1="199" y1="152" x2="199" y2="179" stroke="#C7D2FE" strokeWidth="1.6" />
            <line x1="219" y1="152" x2="219" y2="180" stroke="#C7D2FE" strokeWidth="1.6" />
            <line x1="240" y1="152" x2="240" y2="180" stroke="#C7D2FE" strokeWidth="1.8" />
            <line x1="261" y1="152" x2="261" y2="180" stroke="#C7D2FE" strokeWidth="1.6" />
            <line x1="281" y1="152" x2="281" y2="179" stroke="#C7D2FE" strokeWidth="1.6" />

            {/* Soft rounded tongue */}
            <ellipse cx="240" cy="233" rx="54" ry="30" fill="url(#tongueGrad)" />
            <path
              d="M240 207 Q240 222 240 232"
              stroke="#BE123C"
              strokeOpacity="0.28"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* Gloss on tongue */}
            <ellipse
              cx="224"
              cy="218"
              rx="18"
              ry="5"
              fill="#FFFFFF"
              fillOpacity="0.32"
            />

            {/* Clean cyan AI scan grid lines inside lens focus */}
            <g opacity="0.55">
              <line x1="168" y1="184" x2="312" y2="184" stroke="#22D3EE" strokeWidth="1.2" />
              <line x1="168" y1="198" x2="312" y2="198" stroke="#22D3EE" strokeWidth="1.2" />
              <line x1="265" y1="145" x2="265" y2="242" stroke="#22D3EE" strokeWidth="1.2" />
              <line x1="283" y1="145" x2="283" y2="242" stroke="#22D3EE" strokeWidth="1.2" />
            </g>
          </g>

          {/* Subtle lower lip shine */}
          <path
            d="M206 241 Q240 250 274 241"
            stroke="#FFFFFF"
            strokeOpacity="0.48"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </g>

        {/* Glowing Cyan Scanning Magnifier */}
        <g className="animate-float-slow">
          {/* Handle */}
          <path
            d="M320 224 L362 268"
            stroke="#0F0B3D"
            strokeWidth="17"
            strokeLinecap="round"
          />
          <path
            d="M322 226 L359 265"
            stroke="url(#lensRim)"
            strokeWidth="9"
            strokeLinecap="round"
          />
          {/* Outer rim glow */}
          <circle
            cx="286"
            cy="190"
            r="50"
            stroke="#22D3EE"
            strokeWidth="3"
            strokeOpacity="0.45"
            filter="url(#softGlow)"
          />
          {/* Glass lens */}
          <circle
            cx="286"
            cy="190"
            r="46"
            fill="url(#lensGlass)"
            stroke="url(#lensRim)"
            strokeWidth="8"
          />
          {/* Lens specular reflection */}
          <path
            d="M259 169 C267 156 286 151 301 157"
            stroke="#FFFFFF"
            strokeOpacity="0.82"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* Tiny cyan target dot inside lens */}
          <circle cx="286" cy="190" r="14" stroke="#22D3EE" strokeWidth="1.8" strokeDasharray="4 4" />
          <circle cx="286" cy="190" r="3.5" fill="#22D3EE" />
        </g>

        {/* Orbiting tiny glowing nodes */}
        <circle cx="88" cy="144" r="6" fill="#22D3EE" filter="url(#softGlow)" />
        <circle cx="408" cy="212" r="5" fill="#8B5CF6" filter="url(#softGlow)" />
        <circle cx="152" cy="75" r="4" fill="#6D4AFF" />

        {/* Floating Medical Shield with Checkmark (top right) */}
        <g className="animate-float-delayed">
          <rect
            x="350"
            y="50"
            width="84"
            height="90"
            rx="22"
            fill="#FFFFFF"
            fillOpacity="0.95"
            stroke="#EDE9FE"
            strokeWidth="2"
          />
          <path
            d="M392 67 L417 77 V97 C417 112 406 123 392 128 C378 123 367 112 367 97 V77 L392 67 Z"
            fill="url(#shieldGrad)"
          />
          <path
            d="M381 97 L389 105 L404 89"
            stroke="#FFFFFF"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        {/* Floating Glossy Tooth Badge (bottom left) */}
        <g className="animate-float-slow">
          <rect
            x="52"
            y="206"
            width="76"
            height="80"
            rx="20"
            fill="#FFFFFF"
            fillOpacity="0.95"
            stroke="#EDE9FE"
            strokeWidth="2"
          />
          <path
            d="M78 224 C83 224 86.5 226.8 90 226.8 C93.5 226.8 97 224 102 224 C109.5 224 113.5 230.8 112 240.2 C110.8 247 108 254.5 105.5 262.4 C104.2 266.8 100.6 268.6 98.4 267.8 C95.8 266.8 94.5 262.6 93.6 257.6 C92.9 253.8 91.5 252.2 90 252.2 C88.5 252.2 87.1 253.8 86.4 257.6 C85.5 262.6 84.2 266.8 81.6 267.8 C79.4 268.6 75.8 266.8 74.5 262.4 C72 254.5 69.2 247 68 240.2 C66.5 230.8 70.5 224 78 224 Z"
            fill="url(#toothBadgeGrad)"
            stroke="#8B5CF6"
            strokeOpacity="0.35"
            strokeWidth="2"
          />
          <path
            d="M77.5 234 C76.8 237 77.2 240.2 78.2 242.8"
            stroke="#6D4AFF"
            strokeOpacity="0.4"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </div>
  );
}

export function ResultShieldIllustration() {
  return (
    <div className="relative mx-auto w-32 h-32 flex items-center justify-center" aria-hidden="true">
      <div className="absolute inset-2 rounded-full bg-gradient-to-tr from-[#6D4AFF]/20 via-[#8B5CF6]/15 to-[#22D3EE]/25 blur-xl" />
      <svg viewBox="0 0 128 128" className="relative z-10 w-28 h-28" fill="none">
        <defs>
          <linearGradient id="emptyShield" x1="28" y1="16" x2="100" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="55%" stopColor="#6D4AFF" />
            <stop offset="100%" stopColor="#0F0B3D" />
          </linearGradient>
          <linearGradient id="emptyShieldRing" x1="12" y1="12" x2="116" y2="116" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.25" />
          </linearGradient>
        </defs>
        <circle
          cx="64"
          cy="64"
          r="54"
          stroke="url(#emptyShieldRing)"
          strokeWidth="2"
          strokeDasharray="6 6"
        />
        <circle cx="64" cy="64" r="44" fill="#F5F3FF" />
        <path
          d="M64 26 L94 38 V62 C94 82 81 97 64 103 C47 97 34 82 34 62 V38 L64 26 Z"
          fill="url(#emptyShield)"
        />
        <path
          d="M51 64 L60 73 L78 54"
          stroke="#22D3EE"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
