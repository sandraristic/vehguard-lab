import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';

import {
  Download,
  History,
  Trash2,
  ChartColumn,
  RefreshCw,
  CircleCheck,
  FlaskConical,
  CalendarDays,
  Archive,
  Info,
} from 'lucide-react';

import { ActionButton } from '@/components/common/ActionButton';

const styles = {
  root: {
    backgroundColor: 'var(--surface)',
    border: '1px solid var(--edge)',
    borderRadius: '16px',
    padding: 'clamp(16px, 2.5vw, 24px)',
    marginBottom: '16px',
    minWidth: 0,
  },

  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '12px',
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
    width: '38px',
    height: '38px',
    backgroundColor: 'var(--accent-bg)',
    border: '1px solid var(--accent-edge)',
    borderRadius: '10px',
    color: 'var(--accent)',
    flexShrink: 0,
  },

  title: {
    fontSize: '18px',
    fontWeight: 700,
    color: 'var(--ink)',
    letterSpacing: '-0.02em',
    margin: 0,
  },

  subtitle: {
    color: 'var(--muted)',
    fontSize: '11px',
    marginTop: '4px',
  },

  hint: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '9px',
    padding: '12px',
    border: '1px solid var(--edge)',
    backgroundColor: 'var(--surface-low)',
    borderRadius: '9px',
    color: 'var(--muted)',
    fontSize: '11px',
    lineHeight: 1.7,
    marginBottom: '18px',

    '& svg': {
      flexShrink: 0,
      color: 'var(--accent)',
      marginTop: '2px',
    },
  },

  alert: {
    marginBottom: '16px',
    borderRadius: '9px',
  },

  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
    alignItems: 'stretch',
    gap: '12px',

    '@media (max-width: 1350px)': {
      gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    },

    '@media (max-width: 1050px)': {
      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    },

    '@media (max-width: 600px)': {
      gridTemplateColumns: 'minmax(0, 1fr)',
    },
  },

  card: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    padding: '16px',
    borderRadius: '12px',
    backgroundColor: 'var(--surface-low)',
    border: '1px solid var(--edge)',
    minWidth: 0,
    overflow: 'hidden',

    transition: `
      background-color 200ms ease,
      border-color 200ms ease
    `,

    '@media (hover: hover)': {
      '&:hover': {
        borderColor: 'var(--accent-edge)',
      },
    },

    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
    },
  },

  selectedCard: {
    borderColor: 'var(--accent)',

    background: `
      linear-gradient(
        145deg,
        var(--accent-bg),
        transparent 80%
      ),
      var(--surface-low)
    `,

    '&::before': {
      content: '""',
      position: 'absolute',
      left: 0,
      right: 0,
      top: 0,
      height: '2px',
      backgroundColor: 'var(--accent)',
    },

    '@media (hover: hover)': {
      '&:hover': {
        borderColor: 'var(--accent)',
      },
    },
  },

  cardTop: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '8px',
    marginBottom: '14px',
  },

  cardIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '34px',
    height: '34px',
    borderRadius: '9px',
    backgroundColor: 'var(--accent-bg)',
    color: 'var(--accent)',
  },

  status: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '11px',
    fontWeight: 600,
  },

  statusDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: 'currentColor',
    flexShrink: 0,
  },

  cardTitle: {
    color: 'var(--ink)',
    fontSize: '14px',
    fontWeight: 650,
    lineHeight: 1.5,
    margin: '0 0 8px',
    overflowWrap: 'anywhere',
  },

  date: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    color: 'var(--muted)',
    fontSize: '10px',
    lineHeight: 1.5,

    '& svg': {
      flexShrink: 0,
    },
  },

  version: {
    color: 'var(--muted)',
    fontSize: '10px',
    marginTop: '7px',
  },

  facts: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: '14px',
    paddingTop: '16px',
    paddingBottom: '16px',
    marginTop: 'auto',
  },

  fact: {
    minWidth: 0,
  },

  factValue: {
    color: 'var(--ink)',
    fontSize: '25px',
    fontWeight: 700,
    lineHeight: 1.1,
    letterSpacing: '-0.03em',
    fontVariantNumeric: 'tabular-nums',
  },

  factLabel: {
    color: 'var(--muted)',
    fontSize: '11px',
    marginTop: '5px',
  },

  actions: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '4px',
    paddingTop: '12px',
    borderTop: '1px solid var(--edge)',

    '& .MuiButton-root': {
      fontSize: '11px',
      textTransform: 'none',
      borderRadius: '7px',
      minWidth: 0,
      padding: '6px 8px',
      boxShadow: 'none',
    },

    '& .MuiButton-startIcon': {
      marginLeft: 0,
      marginRight: '5px',
    },
  },

  deleteAction: {
    display: 'flex',
    marginLeft: 'auto',
  },

  loader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    minHeight: '180px',
    color: 'var(--muted)',
    fontSize: '13px',

    '& .MuiCircularProgress-root': {
      color: 'var(--accent)',
    },
  },

  empty: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    padding: '40px 16px',
    gap: '12px',
    border: '1px dashed var(--edge)',
    borderRadius: '12px',

    '& > svg': {
      color: 'var(--accent)',
    },
  },

  emptyTitle: {
    color: 'var(--ink)',
    fontSize: '16px',
    fontWeight: 600,
    margin: 0,
  },

  emptyDescription: {
    color: 'var(--muted)',
    fontSize: '12px',
    lineHeight: 1.7,
    maxWidth: '400px',
    margin: 0,
  },
};

function ExperimentCard({ item, title, selected, onSelect, onExport, onDelete }) {
  const statusColor = item.complete ? 'var(--green)' : 'var(--amber)';

  return (
    <Box
      component="article"
      sx={{
        ...styles.card,
        ...(selected ? styles.selectedCard : {}),
      }}
    >
      <Box sx={styles.cardTop}>
        <Box sx={styles.cardIcon}>
          <FlaskConical size={18} strokeWidth={1.8} />
        </Box>

        <Box
          sx={{
            ...styles.status,
            color: statusColor,
          }}
        >
          <Box sx={styles.statusDot} />

          {item.complete ? 'Complete' : 'Partial'}
        </Box>
      </Box>

      <Typography component="h3" variant="inherit" sx={styles.cardTitle}>
        {title}
      </Typography>

      <Box sx={styles.date}>
        <CalendarDays size={13} />

        {new Date(item.createdAt).toLocaleString()}
      </Box>

      <Box sx={styles.version}>Version {item.version}</Box>

      <Box sx={styles.facts}>
        <Box sx={styles.fact}>
          <Box sx={styles.factValue}>{item.trialCount}</Box>

          <Box sx={styles.factLabel}>Trials</Box>
        </Box>

        <Box sx={styles.fact}>
          <Box sx={styles.factValue}>{item.configurationCount}</Box>

          <Box sx={styles.factLabel}>Configurations</Box>
        </Box>
      </Box>

      <Box sx={styles.actions}>
        <Button
          size="small"
          variant={selected ? 'contained' : 'text'}
          startIcon={selected ? <CircleCheck size={14} /> : <ChartColumn size={14} />}
          onClick={() => onSelect(item.id)}
          aria-pressed={selected}
        >
          {selected ? 'Selected' : 'Analyze'}
        </Button>

        <ActionButton
          size="small"
          variant="text"
          startIcon={<Download size={14} />}
          action={() => onExport(item.id)}
        >
          Export
        </ActionButton>

        <Box sx={styles.deleteAction}>
          <ActionButton
            size="small"
            variant="text"
            color="error"
            title="Delete saved experiment"
            aria-label="Delete saved experiment"
            action={() => onDelete(item.id)}
          >
            <Trash2 size={16} />
          </ActionButton>
        </Box>
      </Box>
    </Box>
  );
}

export function SavedExperiments({
  runs,
  capacity,
  loading,
  error,
  selected,
  getTitle,
  onRefresh,
  onSelect,
  onExport,
  onDelete,
}) {
  return (
    <Box component="section" sx={styles.root}>
      <Box sx={styles.header}>
        <Box sx={styles.heading}>
          <Box sx={styles.headingIcon}>
            <Archive size={20} strokeWidth={1.8} />
          </Box>

          <Box>
            <Typography component="h2" variant="inherit" sx={styles.title}>
              Saved experiments
            </Typography>

            <Box sx={styles.subtitle}>Manage your locally stored research evidence.</Box>
          </Box>
        </Box>

        <ActionButton size="small" startIcon={<RefreshCw size={15} />} action={onRefresh}>
          Refresh
        </ActionButton>
      </Box>

      <Box sx={styles.hint}>
        <Info size={15} />

        <Box>
          Export important evidence before deleting a run. At capacity, new runs remain exportable
          from the laboratory but are not automatically archived. Existing records are never
          automatically removed.
        </Box>
      </Box>

      {runs.length >= capacity && (
        <Alert severity="warning" sx={styles.alert}>
          Archive capacity reached. Export and delete an old experiment to make room. All existing
          records are preserved.
        </Alert>
      )}

      {error && (
        <Alert severity="error" sx={styles.alert}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={styles.loader} role="status">
          <CircularProgress size={24} thickness={4} />

          <Box>Loading saved experiments…</Box>
        </Box>
      ) : !runs.length ? (
        <Box sx={styles.empty}>
          <History size={32} strokeWidth={1.5} />

          <Typography component="h3" variant="inherit" sx={styles.emptyTitle}>
            No experiments yet
          </Typography>

          <Typography component="p" variant="inherit" sx={styles.emptyDescription}>
            Run a browser experiment in Research laboratory to populate this archive.
          </Typography>
        </Box>
      ) : (
        <Box sx={styles.grid}>
          {runs.map((item) => (
            <ExperimentCard
              key={item.id}
              item={item}
              title={getTitle(item)}
              selected={selected === item.id}
              onSelect={onSelect}
              onExport={onExport}
              onDelete={onDelete}
            />
          ))}
        </Box>
      )}
    </Box>
  );
}
