import {
  ShieldCheck,
  Activity,
  CarFront,
  FlaskConical,
  History,
  LayoutDashboard,
  Info,
  ClipboardCheck,
} from 'lucide-react';

export const navItems = [
  {
    id: 'command',
    label: 'Command center',
    subtitle: 'Live system overview and interactive demonstration.',
    icon: LayoutDashboard,
  },
  {
    id: 'guide',
    label: 'Interactive guide',
    subtitle: 'System overview and guided exploration.',
    icon: ShieldCheck,
  },
  {
    id: 'cockpit',
    label: 'Vehicle cockpit',
    subtitle: 'Watch what the dashboard decides to display.',
    icon: CarFront,
  },
  {
    id: 'drive',
    label: 'Security laboratory',
    subtitle: 'Drive, inject faults, and inspect incoming signals.',
    icon: Activity,
  },
  {
    id: 'lab',
    label: 'Research laboratory',
    subtitle: 'Run paired browser experiments and export evidence.',
    icon: FlaskConical,
  },
  {
    id: 'validation',
    label: 'Research validation',
    subtitle: 'Independently verify experimental metrics.',
    icon: ClipboardCheck,
  },

  {
    id: 'history',
    label: 'Experiment history',
    subtitle: 'Review saved runs, analytics, and exported evidence.',
    icon: History,
  },

  {
    id: 'about',
    label: 'About the research',
    subtitle: 'Study scope, methodology, and reproducibility.',
    icon: Info,
  },
];

export const pageMeta = {
  command: {
    eyebrow: 'LIVE OVERVIEW / TELEMETRY RESEARCH',
    title: 'Command center',
    description:
      'Explore the stale-telemetry problem, observe live simulator measurements, and compare monitoring policies through an interactive demonstration.',
    tips: [],
  },

  guide: {
    eyebrow: 'GUIDED EXPLORATION / TELEMETRY RESEARCH',
    title: 'Interactive guide',
    description:
      'This workspace explains the stale-telemetry problem, shows it live, and lets you run controlled browser experiments that compare three monitoring policies.',
    tips: [
      'Start with the guided demo if this is your first visit.',
      'Use the Security Laboratory for interactive exploration.',
      'Use the Research Laboratory when you want exportable evidence.',
    ],
  },

  cockpit: {
    eyebrow: 'LIVE EXPLORATION / DASHBOARD VIEW',
    title: 'Vehicle cockpit',
    hideTitle: true,
    description:
      'Explore how communication faults and monitoring policies affect the vehicle dashboard. Compare the simulated vehicle state with the measurements accepted for display.',
    tips: [
      'Run the guided speed interruption first.',
      'Select a policy using the buttons or comparison cards.',
      'Focus on displayed values and source age, not on the synthetic driving scene.',
    ],
  },

  drive: {
    eyebrow: 'INTERACTIVE EXPLORATION / SECURITY LAB',
    title: 'Security laboratory',
    description:
      'This page is for hands-on exploration. You can drive the synthetic vehicle, inject one communication fault at a time, and inspect how source and received values diverge.',
    tips: [
      'Use Scenario Library to load a ready-made demo quickly.',
      'The reference feed bypasses fault injection for observation only.',
      'Try fullscreen on the simulator to present the app more clearly.',
    ],
  },

  lab: {
    eyebrow: 'CONTROLLED STUDY / BROWSER EVIDENCE',
    title: 'Research laboratory',
    description:
      'Run paired telemetry traces through three policies, measure their displayed DOM states, and export reproducible evidence. The live simulator is independent of this benchmark.',
    tips: [
      'Keep the tab visible while experiments run.',
      'Use multiple paired seeds when you want more reliable summaries.',
      'Export both summary CSV and raw JSON evidence after complete runs.',
    ],
  },

  validation: {
    eyebrow: 'RESEARCH / INDEPENDENT VERIFICATION',
    title: 'Research validation',
    description:
      'Recalculate per-signal metrics from raw experimental evidence with an independent Python implementation.',
    tips: [],
  },

  history: {
    eyebrow: 'LOCAL ARCHIVE / RESEARCH RECORDS',
    title: 'Experiment history',
    description:
      'This page stores previous experiments in the browser, lets you revisit evidence, and provides quick descriptive analytics without needing a separate backend.',
    tips: [
      'Use Analyze to inspect saved runs.',
      'Keep incomplete runs separate from final series.',
      'Use exports here when preparing figures or tables for the paper.',
    ],
  },

  about: {
    eyebrow: 'RESEARCH / REPRODUCIBILITY',
    title: 'About the research',
    description: 'Scientific scope, software versions, and reproducibility.',
    tips: [],
  },
};

export const pagePaths = {
  command: '/',
  guide: '/guide',
  cockpit: '/cockpit',
  drive: '/security-lab',
  lab: '/research-lab',
  history: '/history',
  validation: '/research-validation',
  about: '/about',
};
