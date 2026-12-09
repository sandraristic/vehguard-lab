import { useEffect, useState } from 'react';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';

import { Download, History, Trash2, ChartColumn, RefreshCw, CircleCheck } from 'lucide-react';

import { ActionButton } from '@/components/common/ActionButton';
import {
  deleteExperiment,
  downloadFile,
  listExperiments,
  exportExperiment,
  MAX_SAVED_EXPERIMENTS,
} from '@/services/experimentHistory';
import { names, policies } from '@/lib/telemetry/model';
import { summarize } from '@/lib/research/analytics';

const METRICS = ['exposure', 'falseWarningPct', 'detectionMs', 'recoveryMs'];
const METRIC_LABELS = { exposure: 'Stale exposure (signal-ms)', falseWarningPct: 'False warning (%)', detectionMs: 'Detection (ms)', recoveryMs: 'Recovery (ms)' };
const experimentTitle = (item) => {
    const id = item.config?.configurationId ?? '';
    if (id.startsWith('suite-'))
        return 'Main evaluation suite';
    if (id.startsWith('sensitivity-'))
        return 'Threshold sensitivity';
    if (id.startsWith('delay-'))
        return 'Delay intensity';
    const fault = { replay: 'Stale-message replay', silence: 'Signal suppression', jitter: 'Delivery delay', disconnect: 'Connection loss', nominal: 'Nominal' }[item.config?.fault ?? 'nominal'];
    return `${fault} · ${item.config?.target ?? 'Unknown signal'}`;
};
const number = (value) => value == null ? 'N/A' : value.toFixed(2);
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
            const saved = (await listExperiments()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
            setRuns(saved);
            setSelected(old => saved.some(run => run.id === old) ? old : saved[0]?.id ?? '');
            setError('');
        }
        catch (e) {
            setError(String(e));
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => { void refresh(); }, []);
    const run = runs.find(item => item.id === selected);
    const rows = run?.rows ?? [];
    const configurations = [...new Set(rows.map(row => row.configurationId ?? 'legacy'))];
    const selectedConfig = configurations.includes(configuration) ? configuration : configurations[0] ?? '';
    const filtered = rows.filter(row => (row.configurationId ?? 'legacy') === selectedConfig && (phase === 'nominal' ? row.scenario === 'nominal' : row.scenario !== 'nominal'));
    const stats = policies.map(policy => ({ policy, stats: summarize(filtered.filter(row => row.policy === policy).flatMap(row => row[metric] === null ? [] : [row[metric]])) }));
    const max = Math.max(1, ...stats.map(item => item.stats?.max ?? 0));
    const exportStats = () => {
        const header = 'configuration,policy,metric,phase,n,mean,median,sd,min,q1,q3,max,approx_ci_low,approx_ci_high';
        const lines = stats.map(({ policy, stats: s }) => [selectedConfig, policy, metric, phase, s?.n ?? 0, s?.mean, s?.median, s?.sd, s?.min, s?.q1, s?.q3, s?.max, s?.low, s?.high].join(','));
        downloadFile(`${selected}-${selectedConfig}-statistics.csv`, [header, ...lines].join('\n'), 'text/csv');
    };
    const exportChart = () => {
        const element = document.getElementById('research-boxplot');
        if (!element)
            throw new Error('No chart available.');
        downloadFile(`${selected}-${metric}.svg`, new XMLSerializer().serializeToString(element), 'image/svg+xml');
    };
    const exportPng = async () => {
        const element = document.getElementById('research-boxplot');
        if (!element)
            throw new Error('No chart available.');
        const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(element)], { type: 'image/svg+xml;charset=utf-8' }));
        try {
            const image = new Image();
            image.src = url;
            await image.decode();
            const canvas = document.createElement('canvas');
            canvas.width = 1520;
            canvas.height = 460;
            const context = canvas.getContext('2d');
            if (!context)
                throw new Error('Canvas unavailable.');
            context.drawImage(image, 0, 0, canvas.width, canvas.height);
            const link = document.createElement('a');
            link.href = canvas.toDataURL('image/png');
            link.download = `${selected}-${metric}.png`;
            link.click();
        }
        finally {
            URL.revokeObjectURL(url);
        }
    };
    return (<Box className="research-workbench">
      <Box component="section" className="panel research-hero">
        <Box className="eyebrow"><History size={16}/> EXPERIMENT ARCHIVE</Box>
        <Typography component="h2" variant="inherit">Evidence that stays with your research.</Typography>
        <p>Completed and interrupted sessions are saved locally in this browser. Export a backup before clearing browser data.</p>
      </Box>
      <Box component="section" className="panel archive-panel">
        <Box className="section-head archive-heading">
          <Box>
<Typography component="h2" variant="inherit">Saved experiments</Typography>
<p>Local archive · <strong>{runs.length} / {MAX_SAVED_EXPERIMENTS}</strong> saved</p>
</Box>
          <ActionButton size="small" startIcon={<RefreshCw size={15}/>} action={refresh}>Refresh</ActionButton>
        </Box>
        <p className="archive-hint">Export important evidence before deleting a run. At capacity, new runs remain exportable from the laboratory but are not automatically archived. Existing records are never automatically removed.</p>
        {runs.length >= MAX_SAVED_EXPERIMENTS && <Alert severity="warning">Archive capacity reached. Export and delete an old experiment to make room. All existing records are preserved.</Alert>}
        {error && <Alert severity="error">{error}</Alert>}
        {loading ? <Box className="archive-loader" role="status"><CircularProgress size={24} thickness={4}/>
<span>Loading saved experiments…</span>
</Box> : !runs.length ? <Box className="empty-state"><History size={32}/>
<Typography component="h3" variant="inherit">No experiments yet</Typography>
<p>Run a browser experiment in Research laboratory to populate this archive.</p>
</Box> : (<Box className="archive-grid">
            {runs.map(item => (<article key={item.id} className={`archive-card ${selected === item.id ? 'is-selected' : ''}`}>
                <Box className="archive-card-top">
<span className="archive-card-icon"><History size={18}/>
</span>
<span className={`archive-status ${item.complete ? 'complete' : 'partial'}`}>{item.complete ? 'Complete' : 'Partial'}</span>
</Box>
                <Typography component="h3" variant="inherit">{experimentTitle(item)}</Typography>
                <small>{new Date(item.createdAt).toLocaleString()}</small>
                <Box className="archive-facts">
<span>
<strong>{item.trialCount}</strong> trials</span>
<span>
<strong>{item.configurationCount}</strong> configs</span>
<span>v{item.version}</span>
</Box>
                <Box className="archive-actions">
                  <Button size="small" variant={selected === item.id ? 'contained' : 'text'} startIcon={selected === item.id ? <CircleCheck size={14}/> : <ChartColumn size={14}/>} onClick={() => setSelected(item.id)} aria-pressed={selected === item.id}>{selected === item.id ? 'Selected' : 'Analyze'}</Button>
                  <ActionButton size="small" variant="text" startIcon={<Download size={15}/>} action={() => exportExperiment(item.id)}>Export</ActionButton>
                  <ActionButton size="small" variant="text" color="error" title="Delete saved experiment" aria-label="Delete saved experiment" action={async () => { if (window.confirm('Delete this locally saved experiment? Make sure you have exported its evidence first.')) {
                await deleteExperiment(item.id);
                await refresh();
            } }}><Trash2 size={16}/>
</ActionButton>
                </Box>
              </article>))}
          </Box>)}
      </Box>
      {run && <Box component="section" className="panel">
        <Box className="eyebrow"><ChartColumn size={16}/> RESEARCH ANALYTICS</Box>
        <Typography component="h2" variant="inherit">Trial-level descriptive statistics</Typography>
        <p>Only the selected run, configuration and scenario group are included. These charts use the legacy summary METRICS; per-signal METRICS are available in the signal CSV. Missing measurements are excluded, not replaced with zero. Approximate normal 95% intervals are shown only for n ≥ 30; they are not paired-effect intervals.</p>
        {!run.complete && <Alert severity="warning">Interrupted run: incomplete pairs may be present. Descriptive inspection only.</Alert>}
        <Box className="actions analytics-controls">
          <TextField select label="Configuration" value={selectedConfig} onChange={e => setConfiguration(e.target.value)}>{configurations.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}</TextField>
          <TextField select label="Metric" value={metric} onChange={e => setMetric(e.target.value)}>{METRICS.map(key => <MenuItem key={key} value={key}>{METRIC_LABELS[key]}</MenuItem>)}</TextField>
          <TextField select label="Scenario group" value={phase} onChange={e => setPhase(e.target.value)}>
<MenuItem value="nominal">Nominal</MenuItem>
<MenuItem value="fault">Fault</MenuItem>
</TextField>
          <ActionButton action={exportStats} startIcon={<Download size={16}/>}>Statistics CSV</ActionButton>
          <ActionButton action={exportChart} startIcon={<Download size={16}/>}>Chart SVG</ActionButton>
          <ActionButton action={exportPng} startIcon={<Download size={16}/>}>Chart PNG</ActionButton>
        </Box>
        <Box className="scroll">
<table>
<thead>
<tr>
<th>Policy</th>
<th>n</th>
<th>Mean</th>
<th>Median</th>
<th>SD</th>
<th>Approx. 95% CI</th>
</tr>
</thead>
<tbody>{stats.map(({ policy, stats: s }) => <tr key={policy}>
<td>{names[policy]}</td>
<td>{s?.n ?? 0}</td>
<td>{number(s?.mean)}</td>
<td>{number(s?.median)}</td>
<td>{number(s?.sd)}</td>
<td>{s?.low == null ? 'N/A' : `${number(s.low)} – ${number(s.high)}`}</td>
</tr>)}</tbody>
</table>
</Box>
        <svg id="research-boxplot" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 230" role="img" aria-label={METRIC_LABELS[metric]}>
          <rect width="760" height="230" rx="12" fill="var(--surface-low)"/>
          <text x="20" y="24" fill="var(--ink)" fontSize="13">{METRIC_LABELS[metric]} · min / quartiles / max</text>
          {stats.map(({ policy, stats: s }, index) => {
                const y = 65 + index * 48;
                const x = (value) => 180 + value / max * 550;
                return <g key={policy}>
<text x="20" y={y + 4} fill="var(--ink)" fontSize="12">{names[policy]}</text>{s ? <>
<line x1={x(s.min)} x2={x(s.max)} y1={y} y2={y} stroke="var(--accent)" strokeWidth="2"/>
<rect x={x(s.q1)} y={y - 10} width={Math.max(1, x(s.q3) - x(s.q1))} height="20" fill="#204b58" stroke="#63dfed"/>
<line x1={x(s.median)} x2={x(s.median)} y1={y - 12} y2={y + 12} stroke="#effcff" strokeWidth="2"/></> : <text x="180" y={y + 4} fill="var(--muted)" fontSize="12">N/A</text>}</g>;
            })}
          {[0, 1, 2, 3, 4].map(i => <text key={i} x={180 + i * 137.5} y="215" fill="var(--muted)" fontSize="10" textAnchor="middle">{(max * i / 4).toFixed(1)}</text>)}
        </svg>
      </Box>}
    </Box>);
};
