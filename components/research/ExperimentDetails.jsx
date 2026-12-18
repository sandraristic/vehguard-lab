import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import {
  ChevronDown,
  ListChecks,
  SlidersHorizontal,
  Info
} from 'lucide-react';

import { keys, signals } from '@/lib/telemetry/model';
import { referenceBudgets } from '@/lib/research/researchTrace';

const styles = {
  root: {
    display: 'grid',
    gap: '12px',
    my: '18px',
    minWidth: 0,
  },

  details: {
    minWidth: 0,
    border: '1px solid var(--edge)',
    borderRadius: '14px',
    backgroundColor: 'var(--surface-low)',

    '&[open] [data-chevron]': {
      transform: 'rotate(180deg)',
    },

    '&[open] > summary': {
      borderBottom: '1px solid var(--edge)',
    },
  },

  summary: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    p: '12px 14px',
    cursor: 'pointer',
    listStyle: 'none',
    borderRadius: '14px',
    userSelect: 'none',
    transition: 'background-color 180ms ease',

    '&::-webkit-details-marker': {
      display: 'none',
    },

    '&:hover': {
      backgroundColor: 'var(--surface-high)',
    },

    '&:focus-visible': {
      outline: '2px solid var(--accent)',
      outlineOffset: '2px',
    },
  },

  icon: {
    display: 'grid',
    placeItems: 'center',
    width: 36,
    height: 36,
    flexShrink: 0,
    borderRadius: '10px',
    color: 'var(--accent)',
    backgroundColor: 'var(--accent-bg)',
    border: '1px solid var(--accent-edge)',
  },

  summaryText: {
    flex: 1,
    minWidth: 0,
  },

  title: {
    fontSize: '13px',
    fontWeight: 700,
    color: 'var(--ink)',
  },

  subtitle: {
    mt: '3px',
    fontSize: '11px',
    lineHeight: 1.5,
    color: 'var(--muted)',
  },

  chevron: {
    display: 'flex',
    alignItems: 'center',
    flexShrink: 0,
    color: 'var(--muted)',
    transition: 'transform 200ms ease',

    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
    },
  },

  content: {
    p: '14px',
    minWidth: 0,

    '@media (max-width: 600px)': {
      p: '10px',
    },
  },

  info: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '10px',
    p: '12px',
    mb: '14px',
    borderRadius: '9px',
    backgroundColor: 'var(--accent-bg)',
    color: 'var(--accent)',

    '& svg': {
      flexShrink: 0,
      mt: '2px',
    },
  },

  infoText: {
    fontSize: '12px',
    lineHeight: 1.65,
    color: 'var(--ink)',
  },

  tableWrapper: {
    minWidth: 0,
    overflowX: 'auto',
    border: '1px solid var(--edge)',
    borderRadius: '10px',

    '& table': {
      width: '100%',
      minWidth: '640px',
      borderCollapse: 'collapse',
      fontVariantNumeric: 'tabular-nums',
      margin: 0,
    },

    '& th': {
      backgroundColor: 'var(--surface-high)',
      color: 'var(--muted)',
      fontSize: '10px',
      fontWeight: 700,
      letterSpacing: '0.04em',
      textTransform: 'uppercase',
      whiteSpace: 'nowrap',
      padding: '12px',
      textAlign: 'left',
    },

    '& td': {
      fontSize: '12px',
      padding: '12px',
      whiteSpace: 'nowrap',
      color: 'var(--muted)',
      borderTop: '1px solid var(--edge)',
    },

    '& td:first-of-type': {
      color: 'var(--ink)',
      fontWeight: 600,
    },

    '& tr:last-of-type td': {
      borderBottom: 0,
    },

    '& tbody tr:hover': {
      backgroundColor: 'var(--surface-high)',
    },
  },

  referenceValue: {
    color: 'var(--accent)',
    fontWeight: 700,
  },

  policyValue: {
    color: 'var(--ink)',
    fontWeight: 600,
  },
};

export const DetailCard = ({ icon: Icon, title, subtitle, open, children }) => (
  <Box component="details" open={open} sx={styles.details}>
    <Box component="summary" sx={styles.summary}>
      <Box sx={styles.icon}>
        <Icon size={18} strokeWidth={1.8} />
      </Box>

      <Box sx={styles.summaryText}>
        <Box sx={styles.title}>{title}</Box>
        <Box sx={styles.subtitle}>{subtitle}</Box>
      </Box>

      <Box data-chevron="" sx={styles.chevron}>
        <ChevronDown size={18} />
      </Box>
    </Box>

    <Box sx={styles.content}>{children}</Box>
  </Box>
);

export const ExperimentDetails = ({ plan, config, mode, faultNames }) => {
  return (
    <Box sx={styles.root}>
      {/* Planned configurations */}

      <DetailCard
        icon={ListChecks}
        title={`Planned configurations (${plan.length})`}
        subtitle="Review the configurations included in the upcoming experiment."
        open={mode !== 'single'}
      >
        <Box sx={styles.tableWrapper}>
          <table aria-label="Planned configurations">
            <thead>
              <tr>
                <th>Configuration</th>
                <th>Fault</th>
                <th>Target</th>
                <th>Common (ms)</th>
                <th>Individual factor</th>
                <th>Delay factor</th>
                <th>Seeds</th>
              </tr>
            </thead>

            <tbody>
              {plan.map((c) => (
                <tr key={c.configurationId}>
                  <td>{c.configurationId}</td>

                  <td>{faultNames[c.fault]}</td>

                  <td>{c.fault === 'disconnect' ? 'All signals' : signals[c.target].label}</td>

                  <td>{c.globalMs}</td>

                  <td>{c.multiplier}×</td>

                  <td>{c.fault === 'jitter' ? c.delayFactor : 'N/A'}</td>

                  <td>{c.repeats}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Box>
      </DetailCard>

      {/* Reference budgets and thresholds */}

      <DetailCard
        icon={SlidersHorizontal}
        title="Reference budgets and thresholds"
        subtitle="Compare reference freshness budgets with policy limits."
      >
        <Box sx={styles.info}>
          <Info size={17} />

          <Typography component="div" sx={styles.infoText}>
            Reference budgets are hypothetical application requirements, not policy thresholds or
            vehicle standards. Nominal delivery jitter is 0–20% of each period.
          </Typography>
        </Box>

        <Box sx={styles.tableWrapper}>
          <table aria-label="Reference budgets and policy thresholds">
            <thead>
              <tr>
                <th>Signal</th>
                <th>Period</th>
                <th>Reference age</th>
                <th>Common limit</th>
                <th>Individual limit</th>
              </tr>
            </thead>

            <tbody>
              {keys.map((key) => (
                <tr key={key}>
                  <td>{signals[key].label}</td>

                  <td>{signals[key].period} ms</td>

                  <td>
                    <Box component="span" sx={styles.referenceValue}>
                      {referenceBudgets[key] * config.referenceScale} ms
                    </Box>
                  </td>

                  <td>
                    <Box component="span" sx={styles.policyValue}>
                      {config.globalMs} ms
                    </Box>
                  </td>

                  <td>
                    <Box component="span" sx={styles.policyValue}>
                      {signals[key].period * config.multiplier} ms
                    </Box>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Box>
      </DetailCard>
    </Box>
  );
};
