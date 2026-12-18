import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import {
  Database,
  Download,
  FileSpreadsheet,
  FileJson,
  ChartNoAxesCombined,
  Info,
} from 'lucide-react';

import { ActionButton } from '@/components/common/ActionButton';
import { DetailCard } from '@/components/research/ExperimentDetails';

import { names } from '@/lib/telemetry/model';

const styles = {
  section: {
    minWidth: 0,
  },

  heading: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    mb: '14px',

    '& h2': {
      m: 0,
    },
  },

  icon: {
    width: 36,
    height: 36,
    borderRadius: '10px',
    display: 'grid',
    placeItems: 'center',
    flexShrink: 0,
    color: 'var(--accent)',
    backgroundColor: 'var(--accent-bg)',
    border: '1px solid var(--accent-edge)',
  },

  grid: {
    display: 'grid',
    gridTemplateColumns: {
      xs: 'minmax(0, 1fr)',
      md: 'repeat(3, minmax(0, 1fr))',
    },
    gap: '12px',
  },

  card: {
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '10px',
    p: '16px',
    borderRadius: '14px',
    border: '1px solid var(--edge)',
    backgroundColor: 'var(--surface-low)',
    transition: 'border-color 180ms ease',

    '&:hover': {
      borderColor: 'var(--accent-edge)',
    },

    '& > .MuiButton-root': {
      mt: 'auto',
    },
  },

  cardHeading: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',

    '& svg': {
      color: 'var(--accent)',
      flexShrink: 0,
    },
  },

  cardTitle: {
    fontSize: '14px',
    fontWeight: 700,
    color: 'var(--ink)',
  },

  description: {
    fontSize: '12px',
    lineHeight: 1.6,
    color: 'var(--muted)',
  },

  notes: {
    my: '16px',
    p: '12px',
    borderRadius: '10px',
    backgroundColor: 'var(--surface-low)',
    border: '1px solid var(--edge)',

    '& summary': {
      cursor: 'pointer',
      fontSize: '12px',
      fontWeight: 600,
      color: 'var(--muted)',
    },

    '&[open] summary': {
      mb: '10px',
    },
  },

  empty: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    gap: '8px',
    p: '32px 16px',
    border: '1px dashed var(--edge)',
    borderRadius: '14px',
    backgroundColor: 'var(--surface-low)',
  },

  emptyIcon: {
    width: 54,
    height: 54,
    borderRadius: '16px',
    display: 'grid',
    placeItems: 'center',
    backgroundColor: 'var(--accent-bg)',
    color: 'var(--accent)',
    mb: '4px',
  },

  resultsHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '8px',
    mb: '12px',
  },

  count: {
    px: '10px',
    py: '5px',
    borderRadius: '8px',
    fontSize: '12px',
    fontVariantNumeric: 'tabular-nums',
    backgroundColor: 'var(--accent-bg)',
    color: 'var(--accent)',
  },

  tableWrapper: {
    overflowX: 'auto',
    border: '1px solid var(--edge)',
    borderRadius: '12px',

    '& table': {
      width: '100%',
      minWidth: 900,
      borderCollapse: 'collapse',
      fontVariantNumeric: 'tabular-nums',
    },

    '& th': {
      textAlign: 'left',
      whiteSpace: 'nowrap',
      fontSize: '11px',
      padding: '12px',
      backgroundColor: 'var(--surface-high)',
      color: 'var(--muted)',
    },

    '& td': {
      fontSize: '12px',
      padding: '12px',
      borderTop: '1px solid var(--edge)',
    },

    '& tbody tr:hover': {
      backgroundColor: 'var(--surface-low)',
    },
  },
};

const EvidenceCard = ({
  icon: Icon,
  title,
  description,
  disabled,
  action,
  variant = 'outlined',
  successMessage,
}) => (
  <Box sx={styles.card}>
    <Box sx={styles.cardHeading}>
      <Icon size={22} />

      <Typography component="h3" variant="inherit" sx={styles.cardTitle}>
        {title}
      </Typography>
    </Box>

    <Typography component="div" sx={styles.description}>
      {description}
    </Typography>

    <ActionButton
      variant={variant}
      startIcon={<Download size={16} />}
      disabled={disabled}
      action={action}
      successMessage={successMessage}
    >
      Download
    </ActionButton>
  </Box>
);

export const ExperimentEvidence = ({
  rows,
  running,
  interruptionNotice,
  faultNames,
  exportCsv,
  exportEvidence,
  exportSignalCsv,
}) => {
  const hasResults = rows.length > 0;
  const visibleRows = rows.slice(-60);

  return (
    <Box component="section" className="panel" sx={styles.section}>
      <Box sx={styles.heading}>
        <Box sx={styles.icon}>
          <Database size={19} />
        </Box>

        <Typography component="h2" variant="inherit">
          Experiment evidence
        </Typography>
      </Box>

      <Box sx={styles.grid}>
        <EvidenceCard
          icon={FileSpreadsheet}
          title="Summary CSV"
          description="Aggregated pilot metrics for comparison across scenarios and monitoring policies."
          variant="contained"
          disabled={!hasResults || running}
          action={exportCsv}
          successMessage="Summary download requested."
        />

        <EvidenceCard
          icon={FileJson}
          title="Raw evidence JSON"
          description="Recorded browser observations for reproducibility and independent numerical verification."
          disabled={(!hasResults && !interruptionNotice) || running}
          action={exportEvidence}
          successMessage="Evidence download requested."
        />

        <EvidenceCard
          icon={ChartNoAxesCombined}
          title="Signal results CSV"
          description="Detailed per-signal exposure, freshness, warnings, detection and recovery metrics."
          disabled={!hasResults || running}
          action={exportSignalCsv}
          successMessage="Per-signal download requested."
        />
      </Box>

      <Box sx={{ my: '16px' }}>
        <DetailCard
          icon={Info}
          title="Methodological notes"
          subtitle="Interpretation and limitations of exported evidence."
        >
          <Typography component="div" sx={styles.description}>
            Summary CSV retains legacy pilot metrics for comparison. The corrected per-signal export
            clips intervals at warm-up and scores all observed states. Signal results CSV provides
            per-signal exposure, reference sensitivity, warning onset, detection and recovery.
            Missing events are N/A. Do not pool different configurations. Frame-observed DOM states
            are not physical screen-paint measurements.
          </Typography>
        </DetailCard>
      </Box>

      {!hasResults ? (
        <Box sx={styles.empty}>
          <Box sx={styles.emptyIcon}>
            <ChartNoAxesCombined size={27} />
          </Box>

          <Typography
            component="h3"
            variant="inherit"
            sx={{ fontSize: '15px', fontWeight: 700, m: 0 }}
          >
            {running ? 'Collecting experiment evidence' : 'No experiment results yet'}
          </Typography>

          <Typography
            sx={{
              ...styles.description,
              maxWidth: 380,
            }}
          >
            {running
              ? 'Results will appear here as trials are completed.'
              : 'Run an experiment to generate observations, compare monitoring policies and export research evidence.'}
          </Typography>
        </Box>
      ) : (
        <>
          <Box sx={styles.resultsHeader}>
            <Box>
              <Typography
                component="h3"
                variant="inherit"
                sx={{ fontSize: '15px', fontWeight: 700, m: 0 }}
              >
                Experiment results
              </Typography>

              <Typography sx={styles.description}>
                Exports include every completed trial.
              </Typography>
            </Box>

            <Box sx={styles.count}>
              Showing {visibleRows.length} of {rows.length} policy rows
            </Box>
          </Box>

          <Box sx={styles.tableWrapper}>
            <table>
              <thead>
                <tr>
                  <th>Configuration</th>
                  <th>Seed</th>
                  <th>Scenario</th>
                  <th>Policy</th>
                  <th>Exposure (signal-ms)</th>
                  <th>False warning (%)</th>
                  <th>Detection (ms)</th>
                  <th>Recovery (ms)</th>
                  <th>Max frame gap (ms)</th>
                </tr>
              </thead>

              <tbody>
                {visibleRows.map((row) => (
                  <tr key={`${row.configurationId}-${row.seed}-${row.scenario}-${row.policy}`}>
                    <td>{row.configurationId}</td>
                    <td>{row.seed}</td>
                    <td>{faultNames[row.scenario]}</td>
                    <td>{names[row.policy]}</td>
                    <td>{row.exposure.toFixed(1)}</td>
                    <td>{row.falseWarningPct?.toFixed(2) ?? 'N/A'}</td>
                    <td>{row.detectionMs?.toFixed(1) ?? 'N/A'}</td>
                    <td>{row.recoveryMs?.toFixed(1) ?? 'N/A'}</td>
                    <td>{row.maxFrameGapMs.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Box>
        </>
      )}
    </Box>
  );
};
