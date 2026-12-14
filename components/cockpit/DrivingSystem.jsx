import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { CarFront, CircleDot, Activity, ShieldCheck, ShieldOff, ShieldAlert } from 'lucide-react';

const styles = {
  root: {
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
    padding: 'clamp(16px, 2vw, 24px) !important',

    '@media (prefers-reduced-motion: reduce)': {
      '& *, & *::before, & *::after': {
        animation: 'none !important',
        transition: 'none !important',
      },
    },
  },

  eyebrow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',

    '& svg': {
      color: 'var(--accent)',
      flexShrink: 0,
    },
  },

  visual: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flex: '1 0 auto',
    minWidth: 0,
    margin: '12px 0 4px',

    '& svg': {
      display: 'block',
      width: '100%',
      maxWidth: '320px',
      height: 'auto',
    },

    '& .driving-vehicle': {
      transition: 'transform 220ms ease-out',
    },

    '& .road-markings': {
      animation: 'roadMovement 1.2s linear infinite',
    },

    '& .assistance-wave': {
      animation: 'assistancePulse 2s ease-in-out infinite',
    },

    '& .assistance-wave-delayed': {
      animationDelay: '0.5s',
    },

    '@keyframes roadMovement': {
      from: {
        strokeDashoffset: 0,
      },

      to: {
        strokeDashoffset: -26,
      },
    },

    '@keyframes assistancePulse': {
      '0%, 100%': {
        opacity: 0.3,
      },

      '50%': {
        opacity: 1,
      },
    },

    '@media (max-width: 600px)': {
      '& svg': {
        maxWidth: '250px',
      },
    },
  },

  status: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '9px',
    marginTop: '4px',
    fontSize: '18px',
    fontWeight: 700,

    '& svg': {
      flexShrink: 0,
    },
  },

  description: {
    color: 'var(--muted)',
    fontSize: '12px !important',
    textAlign: 'center',
    margin: '7px 0 18px !important',
  },

  readings: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    paddingTop: '18px',
    marginTop: 'auto',
    borderTop: '1px solid var(--edge)',
  },

  reading: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '9px',
    minWidth: 0,
    padding: '4px 10px',
    textAlign: 'center',

    '& + &': {
      borderLeft: '1px solid var(--edge)',
    },
  },

  readingIcon: {
    color: 'var(--accent)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },

  label: {
    color: 'var(--muted)',
    fontSize: '10px',
    fontWeight: 600,
    letterSpacing: '0.06em',
    lineHeight: 1.5,
  },

  valueRow: {
    display: 'flex',
    alignItems: 'baseline',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: '4px',
  },

  value: {
    color: 'var(--ink)',
    fontSize: 'clamp(19px, 2vw, 27px)',
    fontWeight: 700,
    lineHeight: 1.2,
    letterSpacing: '-0.035em',
    fontVariantNumeric: 'tabular-nums',
    overflowWrap: 'anywhere',
  },

  unit: {
    color: 'var(--muted)',
    fontSize: '12px',
    fontWeight: 500,
  },
};

const DrivingReading = ({ icon: Icon, label, value, unit }) => {
  const available = Number.isFinite(value);

  return (
    <Box sx={styles.reading}>
      <Box sx={styles.readingIcon}>
        <Icon size={18} strokeWidth={1.7} />
      </Box>

      <Box sx={styles.label}>{label}</Box>

      <Box sx={styles.valueRow}>
        <Box
          sx={{
            ...styles.value,
            color: available ? 'var(--ink)' : 'var(--amber)',
          }}
        >
          {available ? value.toFixed(1) : 'N/A'}
        </Box>

        {available && (
          <Box component="span" sx={styles.unit}>
            {unit}
          </Box>
        )}
      </Box>
    </Box>
  );
};

export const DrivingSystem = ({ assist, steering, acceleration }) => {
  const isUnknown = assist == null;

  const isActive = !isUnknown && Boolean(assist);

  const status = isUnknown ? 'Status unknown' : isActive ? 'Assist active' : 'Assist inactive';

  const statusColor = isUnknown ? 'var(--amber)' : isActive ? 'var(--green)' : 'var(--muted)';

  const StatusIcon = isUnknown ? ShieldAlert : isActive ? ShieldCheck : ShieldOff;

  const steeringAvailable = Number.isFinite(steering);

  const rotation = steeringAvailable ? Math.max(-30, Math.min(30, steering)) : 0;

  const roadColor = isActive ? 'var(--accent)' : 'var(--muted)';

  return (
    <Box component="section" className="panel" sx={styles.root}>
      <Box className="eyebrow" sx={styles.eyebrow}>
        <CarFront size={16} />
        DRIVING SYSTEM
      </Box>

      <Box sx={styles.visual} aria-hidden="true">
        <svg viewBox="0 0 340 235" fill="none" focusable="false">
          <defs>
            <linearGradient id="drivingVehicleGradient" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#c4deef" />
              <stop offset="1" stopColor="#446783" />
            </linearGradient>

            <radialGradient id="drivingGlow">
              <stop stopColor="var(--accent)" stopOpacity="0.16" />

              <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Background glow */}

          <ellipse cx="170" cy="130" rx="135" ry="105" fill="url(#drivingGlow)" />

          {/* Road surface */}

          <path d="M126 10H214L308 225H32Z" fill="var(--surface-high)" fillOpacity="0.35" />

          {/* Road boundaries */}

          <path
            d="M126 10L32 225M214 10L308 225"
            stroke={roadColor}
            strokeWidth="1.8"
            strokeOpacity={isActive ? 0.7 : 0.25}
          />

          {/* Animated road markings */}

          <path
            className={isActive ? 'road-markings' : undefined}
            d="M170 10V225"
            stroke={roadColor}
            strokeWidth="1.5"
            strokeDasharray="12 14"
            strokeOpacity="0.35"
          />

          {/* Radar reference rings */}

          {[45, 75, 105].map((radius) => (
            <circle
              key={radius}
              cx="170"
              cy="130"
              r={radius}
              stroke="var(--accent)"
              strokeOpacity={isActive ? 0.13 : 0.05}
              strokeDasharray="4 6"
            />
          ))}

          {/* Assistance indicators */}

          {isActive && (
            <>
              <path
                className="assistance-wave"
                d="M150 62Q170 40 190 62"
                stroke="var(--accent)"
                strokeWidth="1.6"
                strokeLinecap="round"
              />

              <path
                className="assistance-wave assistance-wave-delayed"
                d="M139 47Q170 14 201 47"
                stroke="var(--accent)"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </>
          )}

          {/* Vehicle */}

          <g transform="translate(170 130)">
            <g
              className="driving-vehicle"
              style={{
                transform: `rotate(${rotation}deg)`,
              }}
            >
              <rect
                x="-30"
                y="-60"
                width="60"
                height="120"
                rx="25"
                fill="url(#drivingVehicleGradient)"
                stroke="#c4ecf9"
                strokeWidth="1.5"
              />

              {/* Front windshield */}

              <path d="M-20 -30Q0 -43 20 -30L17 -8H-17Z" fill="#15283b" />

              {/* Rear windshield */}

              <path d="M-17 14H17L20 34Q0 43 -20 34Z" fill="#15283b" />

              {/* Wheels */}

              {[
                [-32, -41],
                [24, -41],
                [-32, 25],
                [24, 25],
              ].map(([x, y]) => (
                <rect key={`${x}-${y}`} x={x} y={y} width="8" height="21" rx="3" fill="#0b1522" />
              ))}

              {/* Headlights */}

              <path
                d="M-18 -51H-8M8 -51H18"
                stroke="#bcffff"
                strokeWidth="3"
                strokeLinecap="round"
              />

              {/* Rear lights */}

              <path
                d="M-19 51H-12M12 51H19"
                stroke="#f17885"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </g>
          </g>
        </svg>
      </Box>

      <Box
        sx={{
          ...styles.status,
          color: statusColor,
        }}
      >
        <StatusIcon size={21} strokeWidth={1.8} />

        {status}
      </Box>

      <Typography component="p" variant="inherit" sx={styles.description}>
        Simulated driving assistance
      </Typography>

      <Box sx={styles.readings}>
        <DrivingReading icon={CircleDot} label="STEERING ANGLE" value={steering} unit="°" />

        <DrivingReading icon={Activity} label="ACCELERATION" value={acceleration} unit="m/s²" />
      </Box>
    </Box>
  );
};
