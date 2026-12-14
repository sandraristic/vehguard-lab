import { useId } from 'react';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { BatteryCharging, Route, Thermometer } from 'lucide-react';

const SEGMENTS = Array.from({ length: 10 }, (_, index) => index);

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
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    flex: '1 0 auto',
    minWidth: 0,
    padding: '24px 0 16px',

    '& svg': {
      display: 'block',
      width: '100%',
      maxWidth: '320px',
      height: 'auto',
    },

    '& .battery-segment': {
      transformBox: 'fill-box',
      transformOrigin: 'left center',
      transition: 'transform 400ms ease, fill 300ms ease',
    },

    '@media (max-width: 600px)': {
      padding: '20px 0 12px',

      '& svg': {
        maxWidth: '260px',
      },
    },
  },

  batteryValue: {
    display: 'flex',
    alignItems: 'baseline',
    justifyContent: 'center',
    gap: '5px',
    marginTop: '12px',
    fontVariantNumeric: 'tabular-nums',
  },

  batteryNumber: {
    fontSize: 'clamp(36px, 4vw, 52px)',
    fontWeight: 700,
    lineHeight: 1.1,
    letterSpacing: '-0.05em',
    transition: 'color 250ms ease',
  },

  batteryUnit: {
    color: 'var(--muted)',
    fontSize: '20px',
    fontWeight: 500,
  },

  status: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '7px',
    marginTop: '12px',
    fontSize: '12px',
    fontWeight: 600,
  },

  dot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: 'currentColor',
    flexShrink: 0,
  },

  description: {
    color: 'var(--muted)',
    fontSize: '12px !important',
    textAlign: 'center',
    margin: '8px 0 18px !important',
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

const EnergyReading = ({ icon: Icon, label, value, unit, digits = 0 }) => {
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
          {available ? value.toFixed(digits) : 'N/A'}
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

export const EnergySystem = ({ battery, range, temperature }) => {
  const gradientId = `battery-gradient-${useId()}`;

  const available = Number.isFinite(battery);

  const percentage = available ? Math.max(0, Math.min(100, battery)) : 0;

  const color = !available || percentage <= 20 ? 'var(--amber)' : 'var(--green)';

  return (
    <Box component="section" className="panel" sx={styles.root}>
      <Box className="eyebrow" sx={styles.eyebrow}>
        <BatteryCharging size={16} />
        ENERGY SYSTEM
      </Box>

      <Box sx={styles.visual}>
        <svg viewBox="0 0 320 125" fill="none" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop stopColor={color} stopOpacity="1" />

              <stop offset="1" stopColor={color} stopOpacity="0.55" />
            </linearGradient>
          </defs>

          {/* Battery body */}

          <rect
            x="12"
            y="12"
            width="284"
            height="100"
            rx="16"
            fill="var(--surface-low)"
            stroke={color}
            strokeOpacity="0.55"
            strokeWidth="1.5"
          />

          {/* Battery terminal */}

          <rect x="300" y="43" width="8" height="38" rx="3" fill={color} fillOpacity="0.55" />

          {/* Charge segments */}

          {SEGMENTS.map((index) => {
            const x = 23 + index * 27;

            const fill = Math.max(0, Math.min(1, (percentage - index * 10) / 10));

            return (
              <g key={index}>
                <rect x={x} y="23" width="22" height="78" rx="5" fill="var(--surface-high)" />

                {available && (
                  <rect
                    className="battery-segment"
                    x={x}
                    y="23"
                    width="22"
                    height="78"
                    rx="5"
                    fill={`url(#${gradientId})`}
                    style={{
                      transform: `scaleX(${fill})`,
                    }}
                  />
                )}
              </g>
            );
          })}

          {/* Unavailable indicator */}

          {!available && (
            <>
              <rect
                x="90"
                y="43"
                width="128"
                height="38"
                rx="8"
                fill="var(--surface)"
                stroke="var(--amber)"
                strokeOpacity="0.5"
              />

              <text
                x="154"
                y="63"
                dominantBaseline="central"
                textAnchor="middle"
                fontSize="12"
                fontWeight="600"
                fill="var(--amber)"
              >
                UNAVAILABLE
              </text>
            </>
          )}
        </svg>

        <Box sx={styles.batteryValue}>
          <Box
            sx={{
              ...styles.batteryNumber,
              color,
            }}
          >
            {available ? battery.toFixed(0) : 'N/A'}
          </Box>

          {available && <Box sx={styles.batteryUnit}>%</Box>}
        </Box>

        <Box
          sx={{
            ...styles.status,
            color,
          }}
        >
          <Box sx={styles.dot} />

          {!available
            ? 'Measurement unavailable'
            : percentage <= 20
              ? 'Low battery charge'
              : 'State of charge'}
        </Box>

        <Typography component="p" variant="inherit" sx={styles.description}>
          Simulated battery capacity
        </Typography>
      </Box>

      <Box sx={styles.readings}>
        <EnergyReading icon={Route} label="ESTIMATED RANGE" value={range} unit="km" />

        <EnergyReading
          icon={Thermometer}
          label="BATTERY TEMP."
          value={temperature}
          unit="°C"
          digits={1}
        />
      </Box>
    </Box>
  );
};
