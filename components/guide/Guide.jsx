import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';

import { ArrowRight, CarFront, FlaskConical, Play, Activity, Compass } from 'lucide-react';

import { TelemetryFlow } from '@/components/guide/TelemetryFlow';

const WORKFLOWS = [
  {
    id: 'cockpit',
    icon: CarFront,
    title: 'Vehicle cockpit',
    description:
      'Best for intuitive explanation. Compare reference values, received messages, and dashboard output in a simpler live setting.',
    action: 'Open cockpit',
  },
  {
    id: 'drive',
    icon: Activity,
    title: 'Security laboratory',
    description:
      'Best for demonstrations. Drive the vehicle, trigger scenarios, inspect signal divergence, and present the simulator visually.',
    action: 'Open security lab',
  },
  {
    id: 'lab',
    icon: FlaskConical,
    title: 'Research laboratory',
    description:
      'Best for evidence collection. Run paired browser experiments, then export summary CSV and raw JSON observations.',
    action: 'Open laboratory',
  },
];

const styles = {
  hero: {
    padding: 'clamp(20px, 2.5vw, 34px) !important',
    overflow: 'hidden',
  },

  eyebrow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '12px',

    '& svg': {
      color: 'var(--accent)',
      flexShrink: 0,
    },
  },

  dot: {
    width: '7px',
    height: '7px',
    borderRadius: '50%',
    backgroundColor: 'var(--accent)',
    boxShadow: '0 0 10px var(--accent)',
    flexShrink: 0,
  },

  title: {
    fontSize: 'clamp(24px, 2.5vw, 36px) !important',
    fontWeight: '700 !important',
    lineHeight: '1.22 !important',
    letterSpacing: '-0.035em',
    margin: '0 0 14px !important',
  },

  highlight: {
    color: 'var(--accent)',
  },

  description: {
    maxWidth: '780px',
    fontSize: '14px !important',
    lineHeight: '1.75 !important',
    margin: '0 !important',
    color: 'var(--muted)',
  },

  actions: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '10px',
    marginTop: '22px',

    '@media (max-width: 600px)': {
      flexDirection: 'column',
      alignItems: 'stretch',

      '& > button, & > span': {
        width: '100%',
      },
    },
  },

  section: {
    minWidth: 0,
    padding: 'clamp(16px, 2vw, 26px) !important',
  },

  sectionTitle: {
    fontSize: 'clamp(19px, 2vw, 24px) !important',
    fontWeight: 700,
    letterSpacing: '-0.025em',
    marginBottom: '16px !important',
  },

  workflows: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: '14px',

    '@media (max-width: 900px)': {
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
    transition: 'border-color 200ms ease',

    '@media (hover: hover)': {
      '&:hover': {
        borderColor: 'var(--accent-edge)',
      },
    },

    '@media (max-width: 600px)': {
      padding: '14px',
      gap: '10px',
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

  cardIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '38px',
    height: '38px',
    borderRadius: '11px',
    backgroundColor: 'var(--accent-bg)',
    color: 'var(--accent)',
    flexShrink: 0,
  },

  cardTitle: {
    fontSize: '14px !important',
    fontWeight: 700,
    lineHeight: '1.4 !important',
    margin: '0 !important',
  },

  cardDescription: {
    color: 'var(--muted)',
    fontSize: '13px !important',
    lineHeight: '1.7 !important',
    margin: '0 !important',
    flex: 1,
  },

  cardFooter: {
    display: 'flex',
    alignItems: 'center',
    marginTop: 'auto',
    paddingTop: '12px',
    borderTop: '1px solid var(--edge)',
  },

  cardAction: {
    paddingLeft: '0 !important',
    color: 'var(--accent)',
    fontWeight: 600,
    gap: '4px',

    '& .MuiButton-endIcon': {
      transition: 'transform 180ms ease',
    },

    '@media (hover: hover)': {
      '&:hover .MuiButton-endIcon': {
        transform: 'translateX(3px)',
      },
    },

    '@media (prefers-reduced-motion: reduce)': {
      '& .MuiButton-endIcon': {
        transition: 'none',
      },

      '&:hover .MuiButton-endIcon': {
        transform: 'none',
      },
    },
  },
};

const GuideCard = ({ icon: Icon, title, description, action, onAction }) => (
  <Box component="article" sx={styles.card}>
    <Box sx={styles.cardHeader}>
      <Box sx={styles.cardIcon}>
        <Icon size={19} strokeWidth={1.8} />
      </Box>

      <Typography component="h3" variant="inherit" sx={styles.cardTitle}>
        {title}
      </Typography>
    </Box>

    <Typography component="p" variant="inherit" sx={styles.cardDescription}>
      {description}
    </Typography>

    {action && (
      <Box sx={styles.cardFooter}>
        <Button sx={styles.cardAction} endIcon={<ArrowRight size={15} />} onClick={onAction}>
          {action}
        </Button>
      </Box>
    )}
  </Box>
);

export function Guide({ onDemo, onCockpit, onLab, onDrive }) {
  const workflowActions = {
    cockpit: onCockpit,
    drive: onDrive,
    lab: onLab,
  };

  return (
    <>
      <Box component="section" className="panel hero command-hero" sx={styles.hero}>
        <Box className="eyebrow" sx={styles.eyebrow}>
          <Box component="span" sx={styles.dot} />
          INTERACTIVE RESEARCH SIMULATOR · LOCAL SYNTHETIC TELEMETRY
        </Box>

        <Typography component="h1" variant="inherit" sx={styles.title}>
          Explore{' '}
          <Box component="span" sx={styles.highlight}>
            telemetry freshness
          </Box>
        </Typography>

        <Typography component="p" variant="inherit" sx={styles.description}>
          Follow a simulated vehicle measurement from source to dashboard. Explore communication
          faults and compare monitoring policies.
        </Typography>

        <Box sx={styles.actions}>
          <Tooltip title="Launches the quickest end-to-end demonstration for first-time users.">
            <Button variant="contained" startIcon={<Play size={15} />} onClick={onDemo}>
              Start guided demo
            </Button>
          </Tooltip>

          <Button endIcon={<ArrowRight size={16} />} onClick={onCockpit}>
            Explore live cockpit
          </Button>

          <Button variant="outlined" onClick={onDrive}>
            Open security laboratory
          </Button>
        </Box>

        <TelemetryFlow />
      </Box>
    </>
  );
}
