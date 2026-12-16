import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';

import {
  Activity,
  ArrowRight,
  ShieldCheck,
  FlaskConical
} from 'lucide-react';

import { HeroVehicle } from '@/components/command/HeroVehicle';
import { keys, policies } from '@/lib/telemetry/model';

const FEATURES = [
  {
    icon: Activity,
    label: `${keys.length} synthetic signals`,
  },
  {
    icon: ShieldCheck,
    label: `${policies.length} monitoring policies`,
  },
  {
    icon: FlaskConical,
    label: 'Controlled experiments',
  },
];

const styles = {
  root: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1.5fr) minmax(0, 1fr)',
    alignItems: 'center',
    gap: '24px',
    padding: 'clamp(20px, 2.5vw, 34px) !important',
    overflow: 'hidden',

    '@media (max-width: 900px)': {
      gridTemplateColumns: '1fr',
      gap: '16px',
    },
  },

  copy: {
    minWidth: 0,

    '@media (max-width: 900px)': {
      order: 2,
    },
  },

  eyebrow: {
    display: 'flex',
    alignItems: 'center',
    gap: '9px',
    marginBottom: '12px',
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
    fontWeight: 700,
    lineHeight: '1.22 !important',
    letterSpacing: '-0.035em',
    margin: '0 0 14px !important',
  },

  highlight: {
    display: 'block',
    color: 'var(--accent)',
  },

  description: {
    maxWidth: '660px',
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
    marginTop: '20px',

    '@media (max-width: 480px)': {
      '& > button': {
        width: '100%',
      },
    },
  },

  features: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '10px 22px',
    marginTop: '24px',
    paddingTop: '16px',
    borderTop: '1px solid var(--edge)',
  },

  feature: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    color: 'var(--muted)',
    fontSize: '11px',
    fontWeight: 600,

    '& svg': {
      color: 'var(--accent)',
      flexShrink: 0,
    },
  },

  visual: {
    minWidth: 0,

    '@media (max-width: 900px)': {
      order: 1,

      '& svg': {
        maxWidth: '280px',
      },
    },

    '@media (max-width: 480px)': {
      '& svg': {
        maxWidth: '240px',
      },
    },
  },
};

export const CommandHero = ({ navigate }) => {
  return (
    <Box component="section" className="panel cc-hero" sx={styles.root}>
      <Box sx={styles.copy}>
        <Box className="eyebrow" sx={styles.eyebrow}>
          <Box component="span" sx={styles.dot} />
          VEHICLE TELEMETRY RESEARCH
        </Box>

        <Typography component="h2" variant="inherit" sx={styles.title}>
          Can a connected dashboard
          <Box component="span" sx={styles.highlight}>
            show outdated data?
          </Box>
        </Typography>

        <Typography component="p" variant="inherit" sx={styles.description}>
          Interrupt a simulated speed signal while the connection stays online. See how three
          monitoring policies respond to the same aging measurement, then collect controlled browser
          evidence in the research laboratory.
        </Typography>

        <Box sx={styles.actions}>
          <Button
            variant="contained"
            endIcon={<ArrowRight size={16} />}
            onClick={() => navigate('guide')}
          >
            Learn step by step
          </Button>

          <Button variant="outlined" onClick={() => navigate('drive')}>
            Explore security lab
          </Button>
        </Box>

        <Box sx={styles.features}>
          {FEATURES.map(({ icon: Icon, label }) => (
            <Box key={label} sx={styles.feature}>
              <Icon size={15} />

              <span>{label}</span>
            </Box>
          ))}
        </Box>
      </Box>

      <Box sx={styles.visual}>
        <HeroVehicle />
      </Box>
    </Box>
  );
};
