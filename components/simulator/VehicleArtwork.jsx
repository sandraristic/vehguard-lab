import simulatorStyles from '@/components/simulator/Simulator.module.css';

import { memo, useId } from 'react';

const withSimulatorStyles = (value) =>
  [value, ...value.split(/\s+/).map((name) => simulatorStyles[name]).filter(Boolean)]
    .filter(Boolean)
    .join(' ');


const RADAR_RADII = [44, 75, 103];
const WHEEL_POSITIONS = [-58, 34];
const STEERING_ROTATION_FACTOR = 0.25;

export const VehicleArtwork = memo(({ connected, steering, speed, powered = true, windSpeed = 0, windDirection = "head" }) => {
  const id = useId();

  const paintId = `${id}-paint`;
  const glowId = `${id}-glow`;

  const rotation = connected ? steering * STEERING_ROTATION_FACTOR : 0;

  const isMoving = connected && speed > 0;

  const longitudinal = speed + (windDirection === "head" ? windSpeed : windDirection === "tail" ? -windSpeed : 0);
  const lateral = windDirection === "cross" ? windSpeed : 0;
  const airflow = Math.hypot(longitudinal, lateral);
  const angle = Math.atan2(-lateral, longitudinal) * 180 / Math.PI;

  return (
    <svg
      viewBox="0 0 280 220"
      className={`sim-car-art ${simulatorStyles['sim-car-art']}`}
      role="img"
      aria-label="Stylized synthetic vehicle, rotated according to simulated steering"
      focusable="false"
    >
      <defs>
        <linearGradient id={paintId} x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#e5f5ff" />
          <stop offset="0.42" stopColor="#8faabd" />
          <stop offset="1" stopColor="#49667e" />
        </linearGradient>

        <radialGradient id={glowId}>
          <stop stopColor="#60d7f2" stopOpacity="0.23" />
          <stop offset="1" stopColor="#60d7f2" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="140" cy="110" rx="130" ry="106" fill={`url(#${glowId})`} />

      {RADAR_RADII.map((radius) => (
        <circle
          key={radius}
          cx="140"
          cy="110"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.16"
          strokeDasharray="3 6"
        />
      ))}

      <path
        d="M140 4V216M20 110H260"
        stroke="currentColor"
        strokeOpacity="0.18"
        strokeDasharray="4 6"
      />

      <g
        className={withSimulatorStyles(isMoving ? 'sim-motion' : '')}
        stroke="currentColor"
        strokeOpacity="0.3"
        strokeWidth="2"
        strokeDasharray="12 18"
      >
        <path d="M72 0V220M208 0V220" />
      </g>

      {connected && airflow > 0.5 && (
        <g transform={`translate(140 110) rotate(${angle})`} fill="none" stroke="#60d7f2" strokeWidth="1.5" strokeOpacity="0.45" strokeDasharray="12 20" aria-hidden="true">
          <g className="sim-airflow" style={{ "--air-duration": `${Math.max(0.25, 2.5 / (1 + airflow / 20))}s` }}>
            {[-85, -55, 55, 85].map(x => <path key={x} d={`M${x} -105 V105`} />)}
          </g>
        </g>
      )}
      <g transform={`translate(140 110) rotate(${rotation})`} opacity={connected ? 1 : 0.5}>
        <rect
          x="-36"
          y="-84"
          width="72"
          height="168"
          rx="27"
          fill="#07121d"
          opacity="0.22"
          transform="translate(3 5)"
        />

        {WHEEL_POSITIONS.map((position) => (
          <g key={position} fill="#101923">
            <rect x="-39" y={position} width="12" height="30" rx="4" />

            <rect x="27" y={position} width="12" height="30" rx="4" />
          </g>
        ))}

        <path
          d="M-25 -77 Q0 -91 25 -77 L34 -44 L35 51 Q32 83 0 85 Q-32 83 -35 51 L-34 -44Z"
          fill={`url(#${paintId})`}
          stroke="#c6e0ed"
        />

        <path d="M-26 -41 Q0 -55 26 -41 L29 -18 Q0 -25 -29 -18Z" fill="#172d40" stroke="#7496ac" />

        <rect x="-23" y="-13" width="46" height="48" rx="8" fill="#344d62" stroke="#adc4d4" />

        <path d="M-26 40 Q0 52 26 40 L22 61 Q0 69 -22 61Z" fill="#172d40" />

        <path d="M-29 -10V33M29 -10V33" stroke="#233c4f" strokeWidth="4" />

        <path
          d="M-25 -72L-12 -76M12 -76L25 -72"
          stroke={connected && powered ? "#c7f7ff" : "#688090"}
          strokeWidth="5"
          strokeLinecap="round"
        />

        <path
          d="M-25 72L-12 76M12 76L25 72"
          stroke={connected && powered ? "#ed6979" : "#74515a"}
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
});

VehicleArtwork.displayName = 'VehicleArtwork';
