import { memo } from 'react';

import Box from '@mui/material/Box';

const MAX_SPEED = 240;
const START_ANGLE = 140;
const SWEEP_ANGLE = 260;
const CENTER = 120;
const RADIUS = 94;

const point = (angle, radius) => {
  const radians = (angle * Math.PI) / 180;

  return {
    x: CENTER + radius * Math.cos(radians),
    y: CENTER + radius * Math.sin(radians),
  };
};

const createArc = (startAngle, endAngle, radius) => {
  const start = point(startAngle, radius);
  const end = point(endAngle, radius);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;

  return [
    `M ${start.x} ${start.y}`,
    `A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y}`,
  ].join(' ');
};

const TRACK = createArc(START_ANGLE, START_ANGLE + SWEEP_ANGLE, RADIUS);

const TICKS = Array.from({ length: 25 }, (_, index) => {
  const angle = START_ANGLE + (index / 24) * SWEEP_ANGLE;
  const major = index % 4 === 0;

  return {
    start: point(angle, major ? 76 : 80),
    end: point(angle, 86),
    label: point(angle, 64),
    value: index * 10,
    major,
  };
});

const styles = {
  root: {
    position: 'relative',
    width: '100%',
    maxWidth: '250px',
    margin: '0 auto',
    minWidth: 0,

    '& svg': {
      display: 'block',
      width: '100%',
      height: 'auto',
      overflow: 'visible',
    },

    '& .speed-progress': {
      transition: 'stroke-dashoffset 220ms ease-out, stroke 200ms ease',
    },

    '@media (max-width: 600px)': {
      maxWidth: '210px',
    },

    '@media (prefers-reduced-motion: reduce)': {
      '& .speed-progress': {
        transition: 'none',
      },
    },
  },

  value: {
    position: 'absolute',
    top: '49%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '3px',
    width: '75%',
    textAlign: 'center',
  },

  number: {
    color: 'var(--ink)',
    fontSize: 'clamp(32px, 3.5vw, 46px)',
    fontWeight: 700,
    letterSpacing: '-0.055em',
    fontVariantNumeric: 'tabular-nums',
    lineHeight: 1,
  },

  unit: {
    color: 'var(--muted)',
    fontSize: '12px',
    fontWeight: 500,
  },

  unavailable: {
    fontSize: '17px',
    fontWeight: 600,
    lineHeight: 1.4,
    color: 'var(--amber)',
  },
};

export const DigitalSpeedometer = memo(function DigitalSpeedometer({
  value,
  color = 'var(--accent)',
  available = true,
}) {
  const hasValue = available && Number.isFinite(value);

  const progress = hasValue ? Math.min(100, Math.max(0, (value / MAX_SPEED) * 100)) : 0;

  return (
    <Box
      sx={styles.root}
      role="img"
      aria-label={hasValue ? `Speed: ${value.toFixed(0)} kilometers per hour` : 'Speed unavailable'}
    >
      <svg viewBox="0 0 240 220" fill="none" aria-hidden="true" focusable="false">
        <path d={TRACK} stroke="var(--surface-high)" strokeWidth="9" strokeLinecap="round" />

        <path
          className="speed-progress"
          d={TRACK}
          pathLength={100}
          stroke={color}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray="100 100"
          strokeDashoffset={100 - progress}
          opacity={hasValue ? 1 : 0}
        />

        {TICKS.map((tick) => (
          <g key={tick.value}>
            <line
              x1={tick.start.x}
              y1={tick.start.y}
              x2={tick.end.x}
              y2={tick.end.y}
              stroke="var(--muted)"
              strokeOpacity={tick.major ? 0.8 : 0.3}
              strokeWidth={tick.major ? 1.5 : 1}
              strokeLinecap="round"
            />

            {tick.major && (
              <text
                x={tick.label.x}
                y={tick.label.y}
                textAnchor="middle"
                dominantBaseline="central"
                fill="var(--muted)"
                fontSize="9"
                fontFamily="Inter, sans-serif"
              >
                {tick.value}
              </text>
            )}
          </g>
        ))}
      </svg>

      <Box sx={styles.value} aria-hidden="true">
        {hasValue ? (
          <>
            <Box
              sx={{
                ...styles.number,
                color,
              }}
            >
              {value.toFixed(0)}
            </Box>

            <Box sx={styles.unit}>km/h</Box>
          </>
        ) : (
          <Box sx={styles.unavailable}>Unavailable</Box>
        )}
      </Box>
    </Box>
  );
});
