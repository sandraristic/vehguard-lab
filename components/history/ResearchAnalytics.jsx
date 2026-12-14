import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';

import {
  ChartColumn,
  Download,
  SlidersHorizontal,
  FlaskConical,
  Info,
  FileSpreadsheet,
  Image,
  ChartNoAxesCombined,
} from 'lucide-react';

import { ActionButton } from '@/components/common/ActionButton';
import { names } from '@/lib/telemetry/model';

const styles = {
  root: {
    backgroundColor: 'var(--surface)',
    border: '1px solid var(--edge)',
    borderRadius: '16px',
    padding: 'clamp(16px, 2.5vw, 26px)',
    minWidth: 0,
  },

  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '16px',
    marginBottom: '16px',
  },

  heading: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },

  headingIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '42px',
    height: '42px',
    borderRadius: '11px',
    color: 'var(--accent)',
    backgroundColor: 'var(--accent-bg)',
    border: '1px solid var(--accent-edge)',
    flexShrink: 0,
  },

  eyebrow: {
    color: 'var(--accent)',
    fontSize: '10px',
    fontWeight: 700,
    letterSpacing: '0.08em',
    marginBottom: '5px',
  },

  title: {
    color: 'var(--ink)',
    fontSize: 'clamp(18px, 2vw, 22px)',
    fontWeight: 700,
    letterSpacing: '-0.025em',
    lineHeight: 1.4,
    margin: 0,
  },

  selectedExperiment: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 14px',
    backgroundColor: 'var(--accent-bg)',
    border: '1px solid var(--accent-edge)',
    borderRadius: '10px',

    '& > svg': {
      color: 'var(--accent)',
      flexShrink: 0,
    },
  },

  selectedLabel: {
    color: 'var(--muted)',
    fontSize: '10px',
    marginBottom: '4px',
  },

  selectedTitle: {
    color: 'var(--ink)',
    fontSize: '12px',
    fontWeight: 600,
  },

  description: {
    color: 'var(--muted)',
    fontSize: '13px',
    lineHeight: 1.8,
    margin: '0 0 18px',
  },

  alert: {
    marginBottom: '18px',
    borderRadius: '10px',
    fontSize: '12px',
  },

  configurationPanel: {
    backgroundColor: 'var(--surface-low)',
    border: '1px solid var(--edge)',
    borderRadius: '12px',
    padding: '16px',
    marginBottom: '20px',
    minWidth: 0,
  },

  subsectionHeading: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '16px',

    '& > svg': {
      color: 'var(--accent)',
      flexShrink: 0,
    },
  },

  subsectionTitle: {
    color: 'var(--ink)',
    fontSize: '13px',
    fontWeight: 600,
    margin: 0,
  },

  filters: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.3fr) minmax(0, 1fr)',
    gap: '14px',

    '& > .MuiTextField-root': {
      minWidth: 0,
    },

    '@media (max-width: 700px)': {
      gridTemplateColumns: 'minmax(0, 1fr)',
    },
  },

  exportSection: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '12px',
    paddingTop: '16px',
    marginTop: '18px',
    borderTop: '1px solid var(--edge)',
  },

  exportLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: 'var(--muted)',
    fontSize: '12px',

    '& > svg': {
      color: 'var(--accent)',
    },
  },

  exportActions: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '8px',

    '& .MuiButton-root': {
      fontSize: '11px',
      textTransform: 'none',
      borderRadius: '8px',
      boxShadow: 'none',
    },

    '@media (max-width: 480px)': {
      width: '100%',

      '& .MuiButton-root': {
        flex: '1 1 auto',
      },
    },
  },

  tableSection: {
    marginBottom: '20px',
    minWidth: 0,
  },

  tableContainer: {
    border: '1px solid var(--edge)',
    borderRadius: '12px',
    overflowX: 'auto',
  },

  table: {
    minWidth: '600px',

    '& .MuiTableCell-root': {
      fontFamily: 'inherit',
      borderBottom: '1px solid var(--edge)',
      color: 'var(--ink)',
      fontSize: '12px',
      padding: '15px 16px',
      whiteSpace: 'nowrap',
      fontVariantNumeric: 'tabular-nums',
    },

    '& .MuiTableCell-head': {
      backgroundColor: 'var(--surface-low)',
      color: 'var(--muted)',
      fontSize: '10px',
      fontWeight: 700,
      letterSpacing: '0.05em',
      textTransform: 'uppercase',
    },

    '& .MuiTableRow-root:last-of-type .MuiTableCell-body': {
      borderBottom: 'none',
    },

    '& .MuiTableRow-root:hover .MuiTableCell-body': {
      backgroundColor: 'var(--surface-low)',
    },
  },

  policyName: {
    display: 'flex',
    alignItems: 'center',
    gap: '9px',
    fontWeight: 600,
  },

  policyDot: {
    width: '7px',
    height: '7px',
    borderRadius: '50%',
    backgroundColor: 'var(--accent)',
    flexShrink: 0,
  },

  mean: {
    color: 'var(--accent)',
    fontWeight: 600,
  },

  chartPanel: {
    border: '1px solid var(--edge)',
    borderRadius: '12px',
    backgroundColor: 'var(--surface-low)',
    padding: 'clamp(14px, 2vw, 22px)',
    minWidth: 0,
  },

  chartHeader: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '14px',
    marginBottom: '16px',
  },

  chartTitle: {
    fontSize: '15px',
    fontWeight: 600,
    color: 'var(--ink)',
    margin: 0,
  },

  chartSubtitle: {
    color: 'var(--muted)',
    fontSize: '11px',
    lineHeight: 1.6,
    marginTop: '5px',
  },

  chartLegend: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '16px',
  },

  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    color: 'var(--muted)',
    fontSize: '10px',
  },

  legendBox: {
    width: '18px',
    height: '10px',
    border: '1px solid var(--accent)',
    backgroundColor: 'var(--accent-bg)',
    borderRadius: '2px',
  },

  legendMedian: {
    width: '2px',
    height: '13px',
    backgroundColor: 'var(--ink)',
  },

  legendRange: {
    width: '20px',
    height: '2px',
    backgroundColor: 'var(--accent)',
  },

  chartScroll: {
    width: '100%',
    overflowX: 'auto',
  },

  chart: {
    display: 'block',
    width: '100%',
    minWidth: '620px',
    maxWidth: '1100px',
    height: 'auto',
    margin: '0 auto',
  },

  note: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '9px',
    paddingTop: '16px',
    marginTop: '18px',
    borderTop: '1px solid var(--edge)',
    color: 'var(--muted)',
    fontSize: '11px',
    lineHeight: 1.7,

    '& > svg': {
      color: 'var(--accent)',
      flexShrink: 0,
      marginTop: '2px',
    },
  },
};

const formatNumber = (value) => (value == null ? 'N/A' : value.toFixed(2));

function StatisticsTable({ stats }) {
  return (
    <Box sx={styles.tableSection}>
      <Box sx={styles.subsectionHeading}>
        <ChartColumn size={17} />

        <Typography component="h3" variant="inherit" sx={styles.subsectionTitle}>
          Descriptive statistics
        </Typography>
      </Box>

      <TableContainer sx={styles.tableContainer}>
        <Table size="small" sx={styles.table} aria-label="Trial-level descriptive statistics">
          <TableHead>
            <TableRow>
              <TableCell>Policy</TableCell>
              <TableCell align="right">n</TableCell>
              <TableCell align="right">Mean</TableCell>
              <TableCell align="right">Median</TableCell>
              <TableCell align="right">SD</TableCell>

              <TableCell align="right">Approx. 95% CI</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {stats.map(({ policy, stats: s }) => (
              <TableRow key={policy}>
                <TableCell component="th" scope="row">
                  <Box sx={styles.policyName}>
                    <Box sx={styles.policyDot} />
                    {names[policy]}
                  </Box>
                </TableCell>

                <TableCell align="right">{s?.n ?? 0}</TableCell>

                <TableCell align="right">
                  <Box component="span" sx={styles.mean}>
                    {formatNumber(s?.mean)}
                  </Box>
                </TableCell>

                <TableCell align="right">{formatNumber(s?.median)}</TableCell>

                <TableCell align="right">{formatNumber(s?.sd)}</TableCell>

                <TableCell align="right">
                  {s?.low == null ? 'N/A' : `${formatNumber(s.low)} - ${formatNumber(s.high)}`}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

function ResearchBoxplot({ stats, max, metricLabel }) {
  return (
    <Box sx={styles.chartPanel}>
      <Box sx={styles.chartHeader}>
        <Box>
          <Box sx={styles.subsectionHeading}>
            <ChartNoAxesCombined size={18} />

            <Typography component="h3" variant="inherit" sx={styles.chartTitle}>
              Distribution by policy
            </Typography>
          </Box>

          <Box sx={styles.chartSubtitle}>{metricLabel}</Box>
        </Box>

        <Box sx={styles.chartLegend}>
          <Box sx={styles.legendItem}>
            <Box sx={styles.legendRange} />
            Min-max
          </Box>

          <Box sx={styles.legendItem}>
            <Box sx={styles.legendBox} />
            Q1-Q3
          </Box>

          <Box sx={styles.legendItem}>
            <Box sx={styles.legendMedian} />
            Median
          </Box>
        </Box>
      </Box>

      <Box sx={styles.chartScroll}>
        <Box
          component="svg"
          id="research-boxplot"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 760 230"
          role="img"
          aria-label={metricLabel}
          sx={styles.chart}
        >
          <rect width="760" height="230" rx="12" fill="var(--surface-low)" />

          <text x="20" y="24" fill="var(--ink)" fontSize="12" fontWeight="600">
            {metricLabel} · min / quartiles / max
          </text>

          {/* Reference grid */}

          {[0, 1, 2, 3, 4].map((i) => (
            <line
              key={`grid-${i}`}
              x1={180 + i * 137.5}
              x2={180 + i * 137.5}
              y1="42"
              y2="192"
              stroke="var(--edge)"
              strokeWidth="1"
              strokeDasharray="3 5"
            />
          ))}

          {/* Policy distributions */}

          {stats.map(({ policy, stats: s }, index) => {
            const y = 65 + index * 48;

            const x = (value) => 180 + (value / max) * 550;

            return (
              <g key={policy}>
                <text x="20" y={y + 4} fill="var(--ink)" fontSize="12">
                  {names[policy]}
                </text>

                {s ? (
                  <>
                    {/* Minimum to maximum */}

                    <line
                      x1={x(s.min)}
                      x2={x(s.max)}
                      y1={y}
                      y2={y}
                      stroke="var(--accent)"
                      strokeWidth="2"
                    />

                    <line
                      x1={x(s.min)}
                      x2={x(s.min)}
                      y1={y - 6}
                      y2={y + 6}
                      stroke="var(--accent)"
                      strokeWidth="1.5"
                    />

                    <line
                      x1={x(s.max)}
                      x2={x(s.max)}
                      y1={y - 6}
                      y2={y + 6}
                      stroke="var(--accent)"
                      strokeWidth="1.5"
                    />

                    {/* Interquartile range */}

                    <rect
                      x={x(s.q1)}
                      y={y - 10}
                      width={Math.max(1, x(s.q3) - x(s.q1))}
                      height="20"
                      rx="2"
                      fill="var(--accent-bg)"
                      stroke="var(--accent)"
                      strokeWidth="1.5"
                    />

                    {/* Median */}

                    <line
                      x1={x(s.median)}
                      x2={x(s.median)}
                      y1={y - 12}
                      y2={y + 12}
                      stroke="var(--ink)"
                      strokeWidth="2"
                    />
                  </>
                ) : (
                  <text x="180" y={y + 4} fill="var(--muted)" fontSize="12">
                    N/A
                  </text>
                )}
              </g>
            );
          })}

          {/* Horizontal axis */}

          <line x1="180" x2="730" y1="192" y2="192" stroke="var(--edge)" strokeWidth="1" />

          {[0, 1, 2, 3, 4].map((i) => (
            <text
              key={i}
              x={180 + i * 137.5}
              y="215"
              fill="var(--muted)"
              fontSize="10"
              textAnchor="middle"
            >
              {((max * i) / 4).toFixed(1)}
            </text>
          ))}
        </Box>
      </Box>
    </Box>
  );
}

export function ResearchAnalytics({
  run,
  experimentTitle,
  configurations,
  selectedConfig,
  metric,
  metrics,
  metricLabels,
  phase,
  stats,
  max,
  onConfigurationChange,
  onMetricChange,
  onPhaseChange,
  onExportStats,
  onExportChart,
  onExportPng,
}) {
  if (!run) {
    return null;
  }

  return (
    <Box component="section" sx={styles.root}>
      {/* Header */}

      <Box sx={styles.header}>
        <Box sx={styles.heading}>
          <Box sx={styles.headingIcon}>
            <ChartColumn size={22} strokeWidth={1.8} />
          </Box>

          <Box>
            <Box sx={styles.eyebrow}>RESEARCH ANALYTICS</Box>

            <Typography component="h2" variant="inherit" sx={styles.title}>
              Trial-level descriptive statistics
            </Typography>
          </Box>
        </Box>

        <Box sx={styles.selectedExperiment}>
          <FlaskConical size={19} />

          <Box>
            <Box sx={styles.selectedLabel}>Selected experiment</Box>

            <Box sx={styles.selectedTitle}>{experimentTitle}</Box>
          </Box>
        </Box>
      </Box>

      <Typography component="p" variant="inherit" sx={styles.description}>
        Only the selected run, configuration and scenario group are included. These charts use the
        legacy summary metrics; per-signal metrics are available in the signal CSV.
      </Typography>

      {!run.complete && (
        <Alert severity="warning" sx={styles.alert}>
          Interrupted run: incomplete pairs may be present. Descriptive inspection only.
        </Alert>
      )}

      {/* Analysis configuration */}

      <Box sx={styles.configurationPanel}>
        <Box sx={styles.subsectionHeading}>
          <SlidersHorizontal size={17} />

          <Typography component="h3" variant="inherit" sx={styles.subsectionTitle}>
            Analysis configuration
          </Typography>
        </Box>

        <Box sx={styles.filters}>
          <TextField
            select
            label="Configuration"
            value={selectedConfig}
            onChange={(event) => onConfigurationChange(event.target.value)}
          >
            {configurations.map((item) => (
              <MenuItem key={item} value={item}>
                {item}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Metric"
            value={metric}
            onChange={(event) => onMetricChange(event.target.value)}
          >
            {metrics.map((key) => (
              <MenuItem key={key} value={key}>
                {metricLabels[key]}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Scenario group"
            value={phase}
            onChange={(event) => onPhaseChange(event.target.value)}
          >
            <MenuItem value="nominal">Nominal</MenuItem>

            <MenuItem value="fault">Fault</MenuItem>
          </TextField>
        </Box>

        {/* Export actions */}

        <Box sx={styles.exportSection}>
          <Box sx={styles.exportLabel}>
            <Download size={16} />
            Export analysis
          </Box>

          <Box sx={styles.exportActions}>
            <ActionButton action={onExportStats} startIcon={<FileSpreadsheet size={15} />}>
              Statistics CSV
            </ActionButton>

            <ActionButton action={onExportChart} startIcon={<Download size={15} />}>
              Chart SVG
            </ActionButton>

            <ActionButton action={onExportPng} startIcon={<Image size={15} />}>
              Chart PNG
            </ActionButton>
          </Box>
        </Box>
      </Box>

      {/* Statistical results */}

      <StatisticsTable stats={stats} />

      {/* Distribution chart */}

      <ResearchBoxplot stats={stats} max={max} metricLabel={metricLabels[metric]} />

      {/* Scientific interpretation note */}

      <Box sx={styles.note}>
        <Info size={16} />

        <Box>
          Missing measurements are excluded, not replaced with zero. Approximate normal 95%
          intervals are shown only for n ≥ 30; they are not paired-effect intervals.
        </Box>
      </Box>
    </Box>
  );
}
