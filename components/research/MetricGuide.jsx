import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { Panel } from '@/components/common/Panel';

import {
  BookOpen,
  Hourglass,
  AlertTriangle,
  Timer,
  RefreshCw,
  Activity,
  Clock,
  TrendingDown,
  Info,
} from 'lucide-react';

const METRICS = [
  {
    id: 'stale-exposure',
    icon: Hourglass,
    title: 'Stale-value exposure',
    unit: 'Signal-ms',
    indicator: 'Lower is better',
    lowerIsBetter: true,
    description:
      'Total time across signals when an over-age measurement is still displayed without an unavailable indication. Two signals exposed for 100 ms each count as 200 signal-ms.',
  },
  {
    id: 'false-warnings',
    icon: AlertTriangle,
    title: 'False warnings',
    unit: '% of fresh signal-time',
    indicator: 'Lower is better',
    lowerIsBetter: true,
    description:
      'During nominal trials, the proportion of fresh measurement time incorrectly marked unavailable. This captures unnecessary loss of information.',
  },
  {
    id: 'detection-latency',
    icon: Timer,
    title: 'Detection latency',
    unit: 'Milliseconds (ms)',
    indicator: 'Lower is better',
    lowerIsBetter: true,
    description:
      'For the target signal, time from the first observed stale interval during the fault to an observed unavailable indication. N/A means no qualifying detection was measured.',
  },
  {
    id: 'recovery-latency',
    icon: RefreshCw,
    title: 'Recovery latency',
    unit: 'Milliseconds (ms)',
    indicator: 'Lower is better',
    lowerIsBetter: true,
    description:
      'Time from the first qualifying fresh target measurement delivered after the fault to the first observed fresh accepted display.',
  },
  {
    id: 'maximum-frame-gap',
    icon: Activity,
    title: 'Maximum frame gap',
    unit: 'Milliseconds (ms)',
    indicator: 'Timing diagnostic',
    lowerIsBetter: false,
    description:
      'Largest interval between browser animation callbacks during a trial. Helps identify scheduling interruptions; it is not CPU utilization or a safety measure.',
  },
  {
    id: 'source-age',
    icon: Clock,
    title: 'Source age',
    unit: 'Milliseconds (ms)',
    indicator: 'Measurement age',
    lowerIsBetter: false,
    description:
      'Elapsed time since a measurement was generated, not since its last delivery. Replaying an older message does not reset its age. Live estimates and controlled experiment timings use different clock arrangements.',
  },
];

const styles = {
  root: {
    minWidth: 0,
    padding: 'clamp(16px, 2vw, 26px)',
  },

  eyebrow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '8px',

    '& svg': {
      color: 'var(--accent)',
      flexShrink: 0,
    },
  },

  title: {
    marginTop: 0,
    lineHeight: 1.35,
    color: 'var(--ink)',
    fontSize: 'clamp(19px, 2vw, 24px)',
    fontWeight: 700,
    letterSpacing: '-0.025em',
    marginBottom: '8px',
  },

  description: {
    marginTop: '6px',
    color: 'var(--muted)',
    fontSize: '13px',
    lineHeight: '1.7',
    marginBottom: '20px',
  },

  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: '14px',

    '@media (max-width: 1100px)': {
      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    },

    '@media (max-width: 600px)': {
      gridTemplateColumns: 'minmax(0, 1fr)',
      gap: '10px',
    },
  },

  card: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
    minWidth: 0,
    padding: '18px',
    border: '1px solid var(--edge)',
    borderRadius: '14px',
    backgroundColor: 'var(--surface-low)',
    transition: 'border-color 180ms ease',

    '@media (hover: hover)': {
      '&:hover': {
        borderColor: 'var(--accent-edge)',
      },
    },

    '@media (max-width: 600px)': {
      padding: '14px',
      gap: '12px',
    },

    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
    },
  },

  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },

  icon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '38px',
    height: '38px',
    flexShrink: 0,
    borderRadius: '11px',
    backgroundColor: 'var(--accent-bg)',
    color: 'var(--accent)',

    '@media (max-width: 600px)': {
      width: '34px',
      height: '34px',
    },
  },

  cardTitle: {
    color: 'var(--ink)',
    fontSize: '14px',
    fontWeight: 600,
    lineHeight: '1.4',
    margin: '0',
  },

  cardDescription: {
    color: 'var(--muted)',
    fontSize: '13px',
    lineHeight: '1.7',
    margin: '0',
    overflowWrap: 'anywhere',
  },

  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '10px',
    marginTop: 'auto',
    paddingTop: '13px',
    borderTop: '1px solid var(--edge)',
  },

  unitGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },

  unitLabel: {
    color: 'var(--muted)',
    fontSize: '9px',
    fontWeight: 600,
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
  },

  unit: {
    color: 'var(--accent)',
    fontSize: '12px',
    fontWeight: 600,
    lineHeight: 1.5,
  },

  indicator: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '11px',
    fontWeight: 600,

    '& svg': {
      flexShrink: 0,
    },
  },
};

const MetricCard = ({ metric }) => {
  const { icon: Icon, title, unit, indicator, lowerIsBetter, description } = metric;

  const IndicatorIcon = lowerIsBetter ? TrendingDown : Info;

  const indicatorColor = lowerIsBetter ? 'var(--green)' : 'var(--muted)';

  return (
    <Box component="article" sx={styles.card}>
      <Box sx={styles.cardHeader}>
        <Box sx={styles.icon}>
          <Icon size={19} strokeWidth={1.8} />
        </Box>

        <Typography component="h3" variant="inherit" sx={styles.cardTitle}>
          {title}
        </Typography>
      </Box>

      <Typography component="p" variant="inherit" sx={styles.cardDescription}>
        {description}
      </Typography>

      <Box sx={styles.footer}>
        <Box sx={styles.unitGroup}>
          <Box sx={styles.unitLabel}>Measurement unit</Box>

          <Box sx={styles.unit}>{unit}</Box>
        </Box>

        <Box
          sx={{
            ...styles.indicator,
            color: indicatorColor,
          }}
        >
          <IndicatorIcon size={14} />

          <span>{indicator}</span>
        </Box>
      </Box>
    </Box>
  );
};

export const MetricGuide = () => {
  return (
    <Panel sx={styles.root}>
      <Box className="eyebrow" sx={styles.eyebrow}>
        <BookOpen size={15} />
        UNDERSTANDING THE RESULTS
      </Box>

      <Typography component="h2" variant="inherit" sx={styles.title}>
        What do the research metrics mean?
      </Typography>

      <Typography component="p" variant="inherit" sx={styles.description}>
        These metrics describe the controlled browser experiment, not driver safety or real vehicle
        performance.
      </Typography>

      <Box sx={styles.grid}>
        {METRICS.map((metric) => (
          <MetricCard key={metric.id} metric={metric} />
        ))}
      </Box>
    </Panel>
  );
};
