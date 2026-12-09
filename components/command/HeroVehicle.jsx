import { memo } from 'react';

import Box from '@mui/material/Box';

export const HeroVehicle = memo(function HeroVehicle() {
  return (
    <Box className="hero-visual" aria-hidden="true">
      <svg viewBox="0 0 360 220" fill="none" focusable="false">
        <defs>
          <linearGradient id="heroCar" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#aac9df" />
            <stop offset="1" stopColor="#446783" />
          </linearGradient>
        </defs>

        <circle
          cx="180"
          cy="110"
          r="91"
          stroke="var(--accent)"
          strokeOpacity="0.18"
          strokeDasharray="3 7"
        />

        <circle cx="180" cy="110" r="72" stroke="var(--accent)" strokeOpacity="0.28" />

        <path d="M24 110H336M180 12V208" stroke="var(--accent)" strokeOpacity="0.17" />

        <path
          d="M95 110H135L147 84 161 135 176 110H225"
          stroke="var(--accent)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        <g transform="translate(180 110)">
          <rect
            x="-28"
            y="-60"
            width="56"
            height="120"
            rx="25"
            fill="url(#heroCar)"
            stroke="#d7f4ff"
            strokeWidth="2"
          />

          <path d="M-19 -28Q0 -42 19 -28L17 -5H-17Z M-17 10H17L19 33Q0 41 -19 33Z" fill="#172b40" />

          <rect x="-26" y="-43" width="8" height="20" rx="3" fill="#182639" />

          <rect x="18" y="-43" width="8" height="20" rx="3" fill="#182639" />

          <rect x="-26" y="25" width="8" height="20" rx="3" fill="#182639" />

          <rect x="18" y="25" width="8" height="20" rx="3" fill="#182639" />

          <path d="M-16 -51H-7M7 -51H16" stroke="#b6ffff" strokeWidth="3" strokeLinecap="round" />
        </g>

        <path
          d="M245 55H313M245 165H313M47 55H115M47 165H115"
          stroke="var(--accent)"
          strokeOpacity="0.35"
        />

        <circle cx="313" cy="55" r="4" fill="var(--accent)" />

        <circle cx="47" cy="165" r="4" fill="var(--accent)" />
      </svg>

      <span>TELEMETRY · FRESHNESS · AVAILABILITY</span>
    </Box>
  );
});
