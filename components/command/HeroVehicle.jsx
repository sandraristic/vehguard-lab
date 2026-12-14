import { memo } from 'react';
import Box from '@mui/material/Box';

const styles = {
  root: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 0,
    overflow: 'hidden',

    '& svg': {
      width: '100%',
      maxWidth: '360px',
      height: 'auto',
    },

    '& .radar-wave': {
      transformOrigin: '180px 110px',
      animation: 'radarPulse 4s ease-out infinite',
    },

    '& .radar-wave-delayed': {
      animationDelay: '2s',
    },

    '& .signal-flow': {
      strokeDasharray: '6 14',
      animation: 'signalFlow 2.5s linear infinite',
    },

    '& .signal-dot': {
      animation: 'signalPulse 2s ease-in-out infinite',
    },

    '& .signal-dot-delayed': {
      animationDelay: '1s',
    },

    '@keyframes radarPulse': {
      '0%': {
        transform: 'scale(0.55)',
        opacity: 0.7,
      },
      '100%': {
        transform: 'scale(1.4)',
        opacity: 0,
      },
    },

    '@keyframes signalFlow': {
      from: {
        strokeDashoffset: 40,
      },
      to: {
        strokeDashoffset: 0,
      },
    },

    '@keyframes signalPulse': {
      '0%, 100%': {
        opacity: 0.4,
      },
      '50%': {
        opacity: 1,
      },
    },

    '@media (prefers-reduced-motion: reduce)': {
      '& .radar-wave, & .signal-flow, & .signal-dot': {
        animation: 'none',
      },

      '& .radar-wave': {
        opacity: 0.15,
      },
    },
  },

  caption: {
    color: 'var(--muted)',
    fontSize: '9px',
    letterSpacing: '0.15em',
    textAlign: 'center',
    marginTop: '4px',
  },
};

export const HeroVehicle = memo(function HeroVehicle() {
  return (
    <Box sx={styles.root} aria-hidden="true">
      <svg viewBox="0 0 360 220" fill="none">
        <defs>
          <linearGradient id="heroCar" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#c4deef" />
            <stop offset="1" stopColor="#446783" />
          </linearGradient>

          <radialGradient id="heroGlow">
            <stop stopColor="var(--accent)" stopOpacity="0.15" />
            <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
          </radialGradient>

          <pattern id="heroGrid" width="18" height="18" patternUnits="userSpaceOnUse">
            <path d="M18 0H0V18" stroke="var(--accent)" strokeOpacity="0.06" />
          </pattern>
        </defs>

        {/* Background */}

        <rect width="360" height="220" fill="url(#heroGrid)" />

        <circle cx="180" cy="110" r="110" fill="url(#heroGlow)" />

        {/* Static radar rings */}

        {[48, 72, 96].map((radius) => (
          <circle
            key={radius}
            cx="180"
            cy="110"
            r={radius}
            stroke="var(--accent)"
            strokeOpacity="0.18"
            strokeDasharray={radius === 96 ? '3 6' : undefined}
          />
        ))}

        {/* Animated radar waves */}

        <circle
          className="radar-wave"
          cx="180"
          cy="110"
          r="72"
          stroke="var(--accent)"
          strokeWidth="1.5"
        />

        <circle
          className="radar-wave radar-wave-delayed"
          cx="180"
          cy="110"
          r="72"
          stroke="var(--accent)"
          strokeWidth="1.5"
        />

        {/* Reference lines */}

        <path
          d="M24 110H336M180 12V208"
          stroke="var(--accent)"
          strokeOpacity="0.14"
          strokeDasharray="3 5"
        />

        {/* Telemetry waveform */}

        <path
          d="M24 110H95L108 86L122 134L136 110H336"
          stroke="var(--accent)"
          strokeOpacity="0.18"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        <path
          className="signal-flow"
          d="M24 110H95L108 86L122 134L136 110H336"
          stroke="var(--accent)"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Vehicle */}

        <g transform="translate(180 110)">
          <rect
            x="-28"
            y="-60"
            width="56"
            height="120"
            rx="25"
            fill="url(#heroCar)"
            stroke="#d7f4ff"
            strokeWidth="1.5"
          />

          <path d="M-19 -28Q0 -42 19 -28L17 -5H-17Z" fill="#172b40" />

          <path d="M-17 10H17L19 33Q0 41 -19 33Z" fill="#172b40" />

          {[
            [-29, -43],
            [21, -43],
            [-29, 25],
            [21, 25],
          ].map(([x, y]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width="8" height="20" rx="3" fill="#182639" />
          ))}

          <path d="M-16 -51H-7M7 -51H16" stroke="#b6ffff" strokeWidth="3" strokeLinecap="round" />
        </g>

        {/* Telemetry connections */}

        <path
          d="M245 55H313M245 165H313M47 55H115M47 165H115"
          stroke="var(--accent)"
          strokeOpacity="0.25"
        />

        <circle className="signal-dot" cx="313" cy="55" r="4" fill="var(--accent)" />

        <circle
          className="signal-dot signal-dot-delayed"
          cx="47"
          cy="165"
          r="4"
          fill="var(--accent)"
        />

        <circle className="signal-dot" cx="313" cy="165" r="2.5" fill="var(--accent)" />
      </svg>

      <Box component="span" sx={styles.caption}>
        TELEMETRY · FRESHNESS · AVAILABILITY
      </Box>
    </Box>
  );
});
