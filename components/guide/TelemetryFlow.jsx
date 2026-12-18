import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import {
  CarFront,
  Radio,
  ShieldCheck,
  Monitor
} from 'lucide-react';

const STEPS = [
  {
    id: 'vehicle',
    icon: CarFront,
    title: 'Simulated vehicle',
    subtitle: 'Signal generation',
    description:
      'A local Node.js service generates synthetic speed, battery, range, steering and assistance measurements.',
  },
  {
    id: 'communication',
    icon: Radio,
    title: 'Communication channel',
    subtitle: 'WebSocket delivery',
    description:
      'WebSocket delivers measurements while fault injection lets you suppress, delay, replay or disconnect signals.',
  },
  {
    id: 'policy',
    icon: ShieldCheck,
    title: 'Monitoring policy',
    subtitle: 'Freshness evaluation',
    description:
      'The selected policy decides whether the latest received measurement is acceptable for display.',
  },
  {
    id: 'display',
    icon: Monitor,
    title: 'Browser display',
    subtitle: 'Display decision',
    description:
      'The dashboard either shows the accepted value or marks the reading as unavailable.',
  },
];

const styles = {
  root: {
    minWidth: 0,
    marginTop: '30px',
    paddingTop: '24px',
    borderTop: '1px solid var(--edge)',

    '@media (max-width: 600px)': {
      marginTop: '24px',
      paddingTop: '20px',
    },
  },

  eyebrow: {
    color: 'var(--muted)',
    fontSize: '10px',
    fontWeight: 700,
    letterSpacing: '0.1em',
    marginBottom: '6px',
  },

  title: {
    lineHeight: 1.35,
    color: 'var(--ink)',
    fontSize: '20px',
    fontWeight: 700,
    margin: '0 0 20px',
    letterSpacing: '-0.025em',
  },

  flow: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'stretch',
    minWidth: 0,
    gap: 0,

    '@media (max-width: 1000px)': {
      flexDirection: 'column',
      alignItems: 'stretch',
    },
  },

  card: {
    position: 'relative',
    flex: '1 1 0',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    minWidth: 0,
    boxSizing: 'border-box',
    padding: '24px 16px 20px',
    border: '1px solid var(--edge)',
    borderRadius: '14px',
    backgroundColor: 'var(--surface-low)',
    textAlign: 'center',
    transition: 'border-color 200ms ease',

    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
    },

    '@media (hover: hover)': {
      '&:hover': {
        borderColor: 'var(--accent-edge)',
      },
    },

    '@media (max-width: 1000px)': {
      flex: '0 0 auto',
      width: '100%',
      height: 'auto',
      minHeight: 'max-content',
      padding: '20px 18px',
      overflow: 'visible',
    },
  },

  number: {
    position: 'absolute',
    top: '12px',
    left: '14px',
    color: 'var(--muted)',
    fontSize: '11px',
    fontWeight: 600,
    fontVariantNumeric: 'tabular-nums',
  },

  iconArea: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '88px',
    height: '88px',
    marginBottom: '16px',
    flexShrink: 0,

    '@media (max-width: 1000px)': {
      width: '72px',
      height: '72px',
      marginBottom: '12px',
    },
  },

  iconRing: {
    position: 'absolute',
    inset: 0,
    border: '1px dashed var(--accent-edge)',
    borderRadius: '50%',
    opacity: 0.65,
    pointerEvents: 'none',
    animation: 'telemetryRing 20s linear infinite',

    '@media (prefers-reduced-motion: reduce)': {
      animation: 'none',
    },

    '@keyframes telemetryRing': {
      from: {
        transform: 'rotate(0deg)',
      },

      to: {
        transform: 'rotate(360deg)',
      },
    },
  },

  icon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '64px',
    height: '64px',
    flexShrink: 0,
    borderRadius: '18px',
    backgroundColor: 'var(--accent-bg)',
    color: 'var(--accent)',
    border: '1px solid var(--accent-edge)',

    '@media (max-width: 1000px)': {
      width: '52px',
      height: '52px',
      borderRadius: '14px',

      '& svg': {
        width: '25px',
        height: '25px',
      },
    },
  },

  cardTitle: {
    color: 'var(--ink)',
    fontSize: '14px',
    fontWeight: 700,
    margin: '0 0 5px',
    lineHeight: '1.4',
    overflowWrap: 'anywhere',
  },

  subtitle: {
    color: 'var(--accent)',
    fontSize: '11px',
    fontWeight: 600,
    lineHeight: 1.5,
    marginBottom: '14px',
  },

  description: {
    color: 'var(--muted)',
    fontSize: '12px',
    lineHeight: '1.7',
    margin: '0',
    overflowWrap: 'anywhere',

    '@media (max-width: 1000px)': {
      maxWidth: '360px',
    },
  },

  connector: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flex: '0 0 48px',
    minWidth: 0,
    color: 'var(--accent)',
    pointerEvents: 'none',

    '& svg': {
      display: 'block',
      width: '48px',
      height: '24px',
      overflow: 'visible',
      flexShrink: 0,
    },

    '& .flow-line': {
      stroke: 'var(--accent)',
      strokeOpacity: 0.4,
    },

    '& .flow-arrow': {
      stroke: 'var(--accent)',
      strokeOpacity: 0.85,
    },

    '& .flow-pulse': {
      stroke: 'var(--accent)',
      strokeDasharray: '10 50',
      strokeDashoffset: 60,
      filter: 'drop-shadow(0 0 4px var(--accent))',
      animation: 'flowPulse 2s linear infinite',

      '@media (prefers-reduced-motion: reduce)': {
        animation: 'none',
      },
    },

    '@keyframes flowPulse': {
      '0%': {
        strokeDashoffset: 60,
        opacity: 0,
      },

      '15%, 75%': {
        opacity: 1,
      },

      '100%': {
        strokeDashoffset: 0,
        opacity: 0,
      },
    },

    '@media (max-width: 1000px)': {
      flex: '0 0 42px',
      width: '100%',
      height: '42px',
      minHeight: '42px',

      '& svg': {
        width: '42px',
        height: '24px',
        transform: 'rotate(90deg)',
      },
    },

    '@media (prefers-reduced-motion: reduce)': {
      '& .flow-pulse': {
        animation: 'none',
        display: 'none',
      },
    },
  },

  footer: {
    marginTop: '20px',
    textAlign: 'center',
    color: 'var(--muted)',
    fontSize: '11px',
    letterSpacing: '0.04em',
    lineHeight: 1.7,

    '@media (max-width: 600px)': {
      marginTop: '16px',
      fontSize: '10px',
    },
  },
};

const Connector = ({ index }) => (
  <Box
    sx={{
      ...styles.connector,

      '& .flow-pulse': {
        ...styles.connector['& .flow-pulse'],
        animationDelay: `${index * 0.4}s`,
      },
    }}
    aria-hidden="true"
  >
    <svg viewBox="0 0 48 24" fill="none" focusable="false">
      <path className="flow-line" d="M2 12H43" strokeWidth="1.5" strokeLinecap="round" />

      <path className="flow-pulse" d="M2 12H35" strokeWidth="2.5" strokeLinecap="round" />

      <path
        className="flow-arrow"
        d="M36 6L43 12L36 18"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </Box>
);

const FlowCard = ({ step, index }) => {
  const { icon: Icon, title, subtitle, description } = step;

  return (
    <Box component="article" sx={styles.card}>
      <Box sx={styles.number}>{String(index + 1).padStart(2, '0')}</Box>

      <Box sx={styles.iconArea} aria-hidden="true">
        <Box sx={styles.iconRing} />

        <Box sx={styles.icon}>
          <Icon size={30} strokeWidth={1.5} />
        </Box>
      </Box>

      <Typography component="h3" variant="inherit" sx={styles.cardTitle}>
        {title}
      </Typography>

      <Box sx={styles.subtitle}>{subtitle}</Box>

      <Typography component="p" variant="inherit" sx={styles.description}>
        {description}
      </Typography>
    </Box>
  );
};

const FlowItem = ({ step, index }) => (
  <>
    <FlowCard step={step} index={index} />

    {index < STEPS.length - 1 && <Connector index={index} />}
  </>
);

export const TelemetryFlow = () => (
  <Box component="section" sx={styles.root} aria-labelledby="telemetry-flow-title">
    <Box sx={styles.eyebrow}>HOW THE SYSTEM WORKS</Box>

    <Typography id="telemetry-flow-title" component="h2" variant="inherit" sx={styles.title}>
      From vehicle to dashboard
    </Typography>

    <Box sx={styles.flow}>
      {STEPS.map((step, index) => (
        <FlowItem key={step.id} step={step} index={index} />
      ))}
    </Box>

    <Box sx={styles.footer}>
      Synthetic telemetry · Communication · Freshness evaluation · Browser display
    </Box>
  </Box>
);
