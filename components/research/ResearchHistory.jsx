import { useEffect, useState } from 'react';

import Box from '@mui/material/Box';

import { ExperimentArchiveHero } from '@/components/history/ExperimentArchiveHero';
import { SavedExperiments } from '@/components/history/SavedExperiments';
import { ResearchAnalytics } from '@/components/history/ResearchAnalytics';

import {
  deleteExperiment,
  downloadFile,
  listExperiments,
  exportExperiment,
  MAX_SAVED_EXPERIMENTS,
} from '@/services/experimentHistory';

import { policies } from '@/lib/telemetry/model';
import { summarize } from '@/lib/research/analytics';

const METRICS = ['exposure', 'falseWarningPct', 'detectionMs', 'recoveryMs'];

const METRIC_LABELS = {
  exposure: 'Stale exposure (signal-ms)',
  falseWarningPct: 'False warning (%)',
  detectionMs: 'Detection (ms)',
  recoveryMs: 'Recovery (ms)',
};

const SVG_EXPORT_PROPERTIES = [
  'fill',
  'stroke',
  'stroke-width',
  'stroke-dasharray',
  'stroke-dashoffset',
  'stroke-linecap',
  'stroke-linejoin',
  'fill-opacity',
  'stroke-opacity',
  'opacity',
  'font-family',
  'font-size',
  'font-weight',
  'font-style',
  'letter-spacing',
  'text-anchor',
  'dominant-baseline',
  'visibility',
];

const experimentTitle = (item) => {
  const id = item.config?.configurationId ?? '';

  if (id.startsWith('suite-')) {
    return 'Main evaluation suite';
  }

  if (id.startsWith('sensitivity-')) {
    return 'Threshold sensitivity';
  }

  if (id.startsWith('delay-')) {
    return 'Delay intensity';
  }

  const fault = {
    replay: 'Stale-message replay',
    silence: 'Signal suppression',
    jitter: 'Delivery delay',
    disconnect: 'Connection loss',
    nominal: 'Nominal',
  }[item.config?.fault ?? 'nominal'];

  return `${fault} · ${item.config?.target ?? 'Unknown signal'}`;
};

const getExportableChart = () => {
  const element = document.getElementById('research-boxplot');

  if (!element) {
    throw new Error('No chart available.');
  }

  const clone = element.cloneNode(true);

  const originalNodes = [element, ...element.querySelectorAll('*')];

  const clonedNodes = [clone, ...clone.querySelectorAll('*')];

  originalNodes.forEach((node, index) => {
    const computed = window.getComputedStyle(node);
    const clonedNode = clonedNodes[index];

    SVG_EXPORT_PROPERTIES.forEach((property) => {
      const value = computed.getPropertyValue(property).trim();

      if (value) {
        clonedNode.style.setProperty(property, value);
      }
    });

    clonedNode.removeAttribute('class');
  });

  // Preserve the original chart coordinate system.
  const viewBox = element.viewBox.baseVal;

  const width = viewBox.width || 760;
  const height = viewBox.height || 230;

  // Remove layout-dependent dimensions.
  clone.style.removeProperty('width');
  clone.style.removeProperty('height');
  clone.style.removeProperty('min-width');
  clone.style.removeProperty('max-width');
  clone.style.removeProperty('min-height');
  clone.style.removeProperty('max-height');

  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));

  clone.setAttribute('viewBox', `${viewBox.x} ${viewBox.y} ${width} ${height}`);

  return new XMLSerializer().serializeToString(clone);
};

const styles = {
  root: {
    display: 'grid',
    gap: '16px',
    minWidth: 0,
    '& > .panel': {
      marginBottom: 0,
    },
  },
};

export const ResearchHistory = () => {
  const [runs, setRuns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState('');
  const [metric, setMetric] = useState('exposure');
  const [configuration, setConfiguration] = useState('');
  const [phase, setPhase] = useState('fault');

  const refresh = async () => {
    setLoading(true);

    try {
      const saved = (await listExperiments()).sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt),
      );

      setRuns(saved);

      setSelected((old) => (saved.some((run) => run.id === old) ? old : (saved[0]?.id ?? '')));

      setError('');
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const run = runs.find((item) => item.id === selected);

  const rows = run?.rows ?? [];

  const configurations = [...new Set(rows.map((row) => row.configurationId ?? 'legacy'))];

  const selectedConfig = configurations.includes(configuration)
    ? configuration
    : (configurations[0] ?? '');

  const filtered = rows.filter(
    (row) =>
      (row.configurationId ?? 'legacy') === selectedConfig &&
      (phase === 'nominal' ? row.scenario === 'nominal' : row.scenario !== 'nominal'),
  );

  const stats = policies.map((policy) => ({
    policy,

    stats: summarize(
      filtered
        .filter((row) => row.policy === policy)
        .flatMap((row) => (row[metric] === null ? [] : [row[metric]])),
    ),
  }));

  const max = Math.max(1, ...stats.map((item) => item.stats?.max ?? 0));

  const handleDelete = async (id) => {
    if (
      window.confirm(
        'Delete this locally saved experiment? Make sure you have exported its evidence first.',
      )
    ) {
      await deleteExperiment(id);

      await refresh();
    }
  };

  const exportStats = () => {
    const header =
      'configuration,policy,metric,phase,n,mean,median,sd,min,q1,q3,max,approx_ci_low,approx_ci_high';

    const lines = stats.map(({ policy, stats: s }) =>
      [
        selectedConfig,
        policy,
        metric,
        phase,
        s?.n ?? 0,
        s?.mean,
        s?.median,
        s?.sd,
        s?.min,
        s?.q1,
        s?.q3,
        s?.max,
        s?.low,
        s?.high,
      ].join(','),
    );

    downloadFile(
      `${selected}-${selectedConfig}-statistics.csv`,
      [header, ...lines].join('\n'),
      'text/csv',
    );
  };

  const exportChart = () => {
    const svg = getExportableChart();

    downloadFile(`${selected}-${metric}.svg`, svg, 'image/svg+xml;charset=utf-8');
  };

  const exportPng = async () => {
    const svg = getExportableChart();

    const url = URL.createObjectURL(
      new Blob([svg], {
        type: 'image/svg+xml;charset=utf-8',
      }),
    );

    try {
      const image = new Image();

      image.src = url;

      await image.decode();

      const canvas = document.createElement('canvas');

      canvas.width = image.naturalWidth * 2;
      canvas.height = image.naturalHeight * 2;

      const context = canvas.getContext('2d');

      if (!context) {
        throw new Error('Canvas unavailable.');
      }

      context.drawImage(image, 0, 0, canvas.width, canvas.height);

      const link = document.createElement('a');

      link.href = canvas.toDataURL('image/png');
      link.download = `${selected}-${metric}.png`;

      document.body.appendChild(link);

      link.click();
      link.remove();
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  return (
    <Box sx={styles.root}>

      <ExperimentArchiveHero runs={runs} capacity={MAX_SAVED_EXPERIMENTS} loading={loading} />

      <SavedExperiments
        runs={runs}
        capacity={MAX_SAVED_EXPERIMENTS}
        loading={loading}
        error={error}
        selected={selected}
        getTitle={experimentTitle}
        onRefresh={refresh}
        onSelect={setSelected}
        onExport={exportExperiment}
        onDelete={handleDelete}
      />

      {run && (
        <ResearchAnalytics
          run={run}
          experimentTitle={experimentTitle(run)}
          configurations={configurations}
          selectedConfig={selectedConfig}
          metric={metric}
          metrics={METRICS}
          metricLabels={METRIC_LABELS}
          phase={phase}
          stats={stats}
          max={max}
          onConfigurationChange={setConfiguration}
          onMetricChange={setMetric}
          onPhaseChange={setPhase}
          onExportStats={exportStats}
          onExportChart={exportChart}
          onExportPng={exportPng}
        />
      )}
    </Box>
  );
};
