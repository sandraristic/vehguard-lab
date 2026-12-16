import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import {
  History,
  Archive,
  CircleCheck,
  Clock,
  Info
} from 'lucide-react';

const styles = {
  root: {
    border: '1px solid var(--accent-edge)',
    borderRadius: '16px',
    padding: 'clamp(20px, 3vw, 32px)',
    marginBottom: '16px',
    minWidth: 0,

    background: `
      radial-gradient(
        ellipse at 90% 10%,
        var(--accent-bg),
        transparent 65%
      ),
      var(--surface)
    `,
  },

  top: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) 190px',
    alignItems: 'center',
    gap: '24px',
    marginBottom: '24px',

    '@media (max-width: 650px)': {
      gridTemplateColumns: 'minmax(0, 1fr)',
      gap: '16px',
    },
  },

  eyebrow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: 'var(--accent)',
    fontSize: '10px',
    fontWeight: 700,
    letterSpacing: '0.1em',
    marginBottom: '10px',
  },

  title: {
    color: 'var(--ink)',
    fontSize: 'clamp(24px, 3vw, 34px)',
    fontWeight: 700,
    letterSpacing: '-0.035em',
    lineHeight: 1.2,
    margin: 0,
  },

  accent: {
    color: 'var(--accent)',
  },

  description: {
    color: 'var(--muted)',
    fontSize: '13px',
    lineHeight: 1.8,
    marginTop: '12px',
    maxWidth: '620px',
  },

  capacity: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',

    '& svg': {
      width: '170px',
      height: '170px',
      overflow: 'visible',
    },

    '@media (max-width: 650px)': {
      '& svg': {
        width: '140px',
        height: '140px',
      },
    },
  },

  capacityRing: {
    transition: `
      stroke-dashoffset 650ms ease,
      stroke 250ms ease
    `,

    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
    },
  },

  metrics: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: '12px',

    '@media (max-width: 480px)': {
      gap: '8px',
    },
  },

  metric: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    padding: '18px',
    backgroundColor: 'var(--surface-low)',
    border: '1px solid var(--edge)',
    borderRadius: '12px',
    minWidth: 0,

    '@media (max-width: 1000px)': {
      flexDirection: 'column',
      alignItems: 'flex-start',
      gap: '10px',
    },

    '@media (max-width: 480px)': {
      padding: '12px',
    },
  },

  metricIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '38px',
    height: '38px',
    borderRadius: '10px',
    backgroundColor: 'var(--accent-bg)',
    flexShrink: 0,
  },

  metricValue: {
    fontSize: 'clamp(22px, 3vw, 30px)',
    fontWeight: 700,
    lineHeight: 1.1,
    fontVariantNumeric: 'tabular-nums',
  },

  metricLabel: {
    color: 'var(--muted)',
    fontSize: '12px',
    marginTop: '5px',
    lineHeight: 1.5,

    '@media (max-width: 480px)': {
      fontSize: '10px',
    },
  },

  note: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '8px',
    paddingTop: '16px',
    marginTop: '18px',
    borderTop: '1px solid var(--edge)',
    color: 'var(--muted)',
    fontSize: '11px',
    lineHeight: 1.7,

    '& svg': {
      flexShrink: 0,
      color: 'var(--accent)',
      marginTop: '2px',
    },
  },
};

function ArchiveCapacity({ count, capacity, loading }) {
  const radius = 60;
  const circumference = 2 * Math.PI * radius;

  const progress = capacity > 0 ? Math.min(1, count / capacity) : 0;

  const offset = circumference * (1 - progress);

  const isFull = count >= capacity;

  const color = isFull ? 'var(--amber)' : 'var(--accent)';

  return (
    <Box sx={styles.capacity}>
      <svg
        viewBox="0 0 170 170"
        role="img"
        aria-label={
          loading ? 'Loading archive capacity' : `${count} of ${capacity} archive slots used`
        }
      >
        <circle
          cx="85"
          cy="85"
          r="76"
          fill="none"
          stroke="var(--accent-edge)"
          strokeWidth="1"
          strokeDasharray="3 6"
          opacity="0.7"
        />

        <circle cx="85" cy="85" r={radius} fill="none" stroke="var(--edge)" strokeWidth="9" />

        <Box
          component="circle"
          cx="85"
          cy="85"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={loading ? circumference : offset}
          transform="rotate(-90 85 85)"
          sx={styles.capacityRing}
        />

        <text x="85" y="83" textAnchor="middle" fill="var(--ink)" fontSize="30" fontWeight="700">
          {loading ? '…' : `${count} / ${capacity}`}
        </text>

        <text x="85" y="102" textAnchor="middle" fill="var(--muted)" fontSize="10">
          Archive capacity
        </text>

        <text x="85" y="117" textAnchor="middle" fill={color} fontSize="10" fontWeight="600">
          {loading ? 'Loading' : `${Math.round(progress * 100)}% used`}
        </text>
      </svg>
    </Box>
  );
}

function ArchiveMetric({ icon: Icon, value, label, color, loading }) {
  return (
    <Box sx={styles.metric}>
      <Box
        sx={{
          ...styles.metricIcon,
          color,
          backgroundColor: `
            color-mix(
              in srgb,
              ${color} 10%,
              transparent
            )
          `,
        }}
      >
        <Icon size={20} strokeWidth={1.8} />
      </Box>

      <Box minWidth={0}>
        <Box
          sx={{
            ...styles.metricValue,
            color,
          }}
        >
          {loading ? '…' : value}
        </Box>

        <Box sx={styles.metricLabel}>{label}</Box>
      </Box>
    </Box>
  );
}

export function ExperimentArchiveHero({ runs, capacity, loading }) {
  const completeCount = runs.filter((run) => run.complete).length;

  const partialCount = runs.length - completeCount;

  return (
    <Box component="section" sx={styles.root}>
      <Box sx={styles.top}>
        <Box>
          <Box sx={styles.eyebrow}>
            <History size={16} />
            EXPERIMENT ARCHIVE
          </Box>

          <Typography component="h2" variant="inherit" sx={styles.title}>
            Your research,{' '}
            <Box component="span" sx={styles.accent}>
              preserved.
            </Box>
          </Typography>

          <Typography component="p" variant="inherit" sx={styles.description}>
            Review, analyze and export experimental evidence stored locally in your browser.
            Completed and interrupted sessions are available for further inspection.
          </Typography>
        </Box>

        <ArchiveCapacity count={runs.length} capacity={capacity} loading={loading} />
      </Box>

      <Box sx={styles.metrics}>
        <ArchiveMetric
          icon={Archive}
          value={runs.length}
          label="Saved experiments"
          color="var(--accent)"
          loading={loading}
        />

        <ArchiveMetric
          icon={CircleCheck}
          value={completeCount}
          label="Completed runs"
          color="var(--green)"
          loading={loading}
        />

        <ArchiveMetric
          icon={Clock}
          value={partialCount}
          label="Partial runs"
          color="var(--amber)"
          loading={loading}
        />
      </Box>

      <Box sx={styles.note}>
        <Info size={15} />

        <Box>
          Experiments are stored locally in this browser. Export a backup before clearing browser
          data.
        </Box>
      </Box>
    </Box>
  );
}
