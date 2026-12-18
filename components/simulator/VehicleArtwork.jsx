import { memo, useId } from 'react';
import Box from '@mui/material/Box';

import simulatorStyles from '@/components/simulator/Simulator.module.css';

const RADAR_RADII = [44, 75, 103];
const WHEEL_POSITIONS = [-58, 34];
const STEERING_ROTATION_FACTOR = 0.25;

const styles = {
  root: {
    '@keyframes vehicleRoadFlow': {
      to: { strokeDashoffset: -60 },
    },
    '@keyframes vehicleAirFlow': {
      to: { strokeDashoffset: -32 },
    },
    '& .vehicle-road-moving': {
      animation: 'vehicleRoadFlow 1.5s linear infinite',
    },
    '& .vehicle-airflow': {
      animation: 'vehicleAirFlow var(--air-duration) linear infinite',
    },
    '@media (prefers-reduced-motion: reduce)': {
      '& .vehicle-road-moving, & .vehicle-airflow': {
        animation: 'none',
      },
    },
  },
};

export const VehicleArtwork = memo(
  ({ connected, steering, speed, powered = true, windSpeed = 0, windDirection = 'head' }) => {
    const id = useId();
    const paintId = `${id}-paint`;
    const glassId = `${id}-glass`;
    const glowId = `${id}-glow`;
    const roadId = `${id}-road`;
    const lightId = `${id}-light`;
    const clipId = `${id}-clip`;

    const rotation = connected ? steering * STEERING_ROTATION_FACTOR : 0;
    const isMoving = connected && speed > 0;
    const longitudinal =
      speed + (windDirection === 'head' ? windSpeed : windDirection === 'tail' ? -windSpeed : 0);
    const lateral = windDirection === 'cross' ? windSpeed : 0;
    const airflow = Math.hypot(longitudinal, lateral);
    const angle = (Math.atan2(-lateral, longitudinal) * 180) / Math.PI;
    const lightsOn = connected && powered;

    return (
      <Box
        component="svg"
        viewBox="0 0 340 250"
        className={`sim-car-art ${simulatorStyles['sim-car-art']}`}
        sx={styles.root}
        role="img"
        aria-label="Stylized synthetic vehicle, rotated according to simulated steering"
        focusable="false"
      >
        <defs>
          <linearGradient id={paintId} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#eef8ff" />
            <stop offset="0.38" stopColor="#a8becd" />
            <stop offset="0.72" stopColor="#7692a7" />
            <stop offset="1" stopColor="#405a71" />
          </linearGradient>
          <linearGradient id={glassId} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#37566d" />
            <stop offset="1" stopColor="#0b1928" />
          </linearGradient>
          <radialGradient id={glowId}>
            <stop stopColor="var(--accent)" stopOpacity="0.15" />
            <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={roadId} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="var(--surface-high)" stopOpacity="0.3" />
            <stop offset="0.5" stopColor="var(--surface-high)" stopOpacity="0.85" />
            <stop offset="1" stopColor="var(--surface-high)" stopOpacity="0.3" />
          </linearGradient>
          <linearGradient id={lightId} x1="0" y1="1" x2="0" y2="0">
            <stop stopColor="#9cecff" stopOpacity="0.25" />
            <stop offset="1" stopColor="#9cecff" stopOpacity="0" />
          </linearGradient>
          <clipPath id={clipId}>
            <rect width="340" height="250" rx="12" />
          </clipPath>
        </defs>

        <g clipPath={`url(#${clipId})`}>
          <ellipse cx="170" cy="125" rx="165" ry="124" fill={`url(#${glowId})`} />

          <g stroke="var(--accent)" strokeWidth="0.7" opacity="0.09">
            {Array.from({ length: 11 }, (_, index) => (
              <path key={`x-${index}`} d={`M${index * 34} 0 V250`} />
            ))}
            {Array.from({ length: 9 }, (_, index) => (
              <path key={`y-${index}`} d={`M0 ${index * 32} H340`} />
            ))}
          </g>

          <rect x="103" width="134" height="250" fill={`url(#${roadId})`} />
          <path
            d="M103 0V250 M237 0V250"
            stroke="var(--muted)"
            strokeOpacity="0.35"
            strokeWidth="1.5"
          />
          <g
            className={isMoving ? 'vehicle-road-moving' : undefined}
            stroke="var(--muted)"
            strokeOpacity="0.48"
            strokeWidth="2"
            strokeDasharray="12 18"
          >
            <path d="M112 -60V310 M228 -60V310" />
          </g>

          {RADAR_RADII.map((radius) => (
            <circle
              key={radius}
              cx="170"
              cy="125"
              r={radius}
              fill="none"
              stroke="var(--accent)"
              strokeOpacity="0.23"
              strokeDasharray="3 6"
            />
          ))}
          <path
            d="M170 5V245 M30 125H310"
            stroke="var(--accent)"
            strokeOpacity="0.14"
            strokeDasharray="4 6"
          />
          <g stroke="var(--accent)" strokeOpacity="0.4" fill="none">
            <path d="M62 18H46V34 M278 18H294V34 M46 216V232H62 M294 216V232H278" />
          </g>

          {connected && airflow > 0.5 && (
            <g
              transform={`translate(170 125) rotate(${angle})`}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="1.5"
              strokeOpacity="0.5"
              strokeDasharray="12 20"
              aria-hidden="true"
            >
              <g
                className="vehicle-airflow"
                style={{ '--air-duration': `${Math.max(0.25, 2.5 / (1 + airflow / 20))}s` }}
              >
                {[-85, -55, 55, 85].map((x) => (
                  <path key={x} d={`M${x} -160 V160`} />
                ))}
              </g>
            </g>
          )}

          <g transform={`translate(170 125) rotate(${rotation})`} opacity={connected ? 1 : 0.5}>
            {lightsOn && <path d="M-24 -72 L-60 -150 H60 L24 -72Z" fill={`url(#${lightId})`} />}
            <rect
              x="-36"
              y="-84"
              width="72"
              height="168"
              rx="27"
              fill="#07121d"
              opacity="0.25"
              transform="translate(4 6)"
            />
            {WHEEL_POSITIONS.map((position) => (
              <g key={position} fill="#101923" stroke="#465768" strokeWidth="0.7">
                <rect x="-39" y={position} width="12" height="30" rx="4" />
                <rect x="27" y={position} width="12" height="30" rx="4" />
                <path
                  d={`M-36 ${position + 5}V${position + 25} M36 ${position + 5}V${position + 25}`}
                  stroke="#71808d"
                  strokeOpacity="0.45"
                />
              </g>
            ))}
            <path
              d="M-25 -77 Q0 -91 25 -77 L34 -44 L35 51 Q32 83 0 85 Q-32 83 -35 51 L-34 -44Z"
              fill={`url(#${paintId})`}
              stroke="#c6e0ed"
              strokeWidth="1.2"
            />
            <path
              d="M-25 -71 Q0 -80 25 -71 L29 -48 Q0 -58 -29 -48Z"
              fill="#d6e5ed"
              opacity="0.36"
            />
            <path
              d="M-26 -41 Q0 -55 26 -41 L29 -18 Q0 -25 -29 -18Z"
              fill={`url(#${glassId})`}
              stroke="#7496ac"
            />
            <rect
              x="-23"
              y="-13"
              width="46"
              height="48"
              rx="8"
              fill={`url(#${paintId})`}
              stroke="#adc4d4"
            />
            <rect
              x="-17"
              y="-8"
              width="34"
              height="31"
              rx="5"
              fill={`url(#${glassId})`}
              opacity="0.85"
            />
            <path d="M-26 40 Q0 52 26 40 L22 61 Q0 69 -22 61Z" fill={`url(#${glassId})`} />
            <path d="M-29 -10V33 M29 -10V33" stroke="#233c4f" strokeWidth="4" />
            <path
              d="M-32 -38L-42 -32 M32 -38L42 -32"
              stroke="#aec5d3"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <path
              d="M-25 -72L-12 -76 M12 -76L25 -72"
              stroke={lightsOn ? '#c7f7ff' : '#688090'}
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M-25 72L-12 76 M12 76L25 72"
              stroke={lightsOn ? '#ed6979' : '#74515a'}
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path d="M-13 77H13" stroke="#253e52" strokeWidth="2" strokeLinecap="round" />
          </g>
        </g>
      </Box>
    );
  },
);

VehicleArtwork.displayName = 'VehicleArtwork';
