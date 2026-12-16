import simulatorStyles from '@/components/simulator/Simulator.module.css';

import { useEffect, useState } from "react";
import { observer } from "mobx-react-lite";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import ButtonBase from "@mui/material/ButtonBase";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Slider from "@mui/material/Slider";
import Tooltip from "@mui/material/Tooltip";

import {
  Activity,
  Crosshair,
  Radio,
  Zap
} from "lucide-react";

import { ReplayLab } from "@/components/simulator/ReplayLab";
import { NetworkExplorer } from "@/components/simulator/NetworkExplorer";
import { DrivingScene } from "@/components/simulator/DrivingScene";
import { SessionTimeline } from "@/components/simulator/SessionTimeline";
import { keys, signals } from "@/lib/telemetry/model";

const withSimulatorStyles = (value) =>
  [value, ...value.split(/\s+/).map((name) => simulatorStyles[name]).filter(Boolean)]
    .filter(Boolean)
    .join(' ');


const SCENARIOS = [
  {
    fault: "silence",
    title: "Signal suppression",
    description: "Stop delivery of one signal while the connection stays open.",
  },
  {
    fault: "replay",
    title: "Stale message replay",
    description: "Resend an earlier measurement with its original timestamp.",
  },
  {
    fault: "jitter",
    title: "Communication delay",
    description: "Delay delivery of the selected measurement.",
  },
  {
    fault: "disconnect",
    title: "Connection loss",
    description:
      "Close the simulated connection. Reconnect manually afterward.",
  },
];
const PRESETS = [
  { title: "Frozen speed", fault: "silence", target: "speed", duration: 12 },
  {
    title: "Old battery message",
    fault: "replay",
    target: "battery",
    duration: 15,
  },
  {
    title: "Delayed steering",
    fault: "jitter",
    target: "steering",
    duration: 10,
  },
  {
    title: "Connection loss",
    fault: "disconnect",
    target: "speed",
    duration: 8,
  },
];

const CHART_WINDOW_MS = 15000;
const SAMPLE_INTERVAL_MS = 150;

const SignalChart = ({ points, unit }) => {
  const values = points.flatMap((p) =>
    p.received === null ? [p.source] : [p.source, p.received],
  );
  const low = Math.min(...values, 0);
  const high = Math.max(...values, low + 1);
  const end = points.at(-1)?.time ?? 0;
  const x = (time) =>
    48 + ((time - end + CHART_WINDOW_MS) / CHART_WINDOW_MS) * 720;
  const y = (value) => 170 - ((value - low) / (high - low)) * 145;
  const path = (key) => {
    let open = false;
    return points
      .map((p) => {
        const value = p[key];
        if (value === null) {
          open = false;
          return "";
        }
        const command = open ? "L" : "M";
        open = true;
        return `${command}${x(p.time).toFixed(1)} ${y(value).toFixed(1)}`;
      })
      .join(" ");
  };
  return (
    <svg
      className={`signal-chart ${simulatorStyles['signal-chart']}`}
      viewBox="0 0 800 205"
      role="img"
      aria-label="Last 15 seconds of reference and received values"
    >
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <line
            x1="48"
            x2="768"
            y1={25 + i * 36.25}
            y2={25 + i * 36.25}
            stroke="var(--edge)"
            strokeDasharray="4 5"
          />
          <text
            x="42"
            y={29 + i * 36.25}
            textAnchor="end"
            fill="var(--muted)"
            fontSize="10"
          >
            {(high - (i * (high - low)) / 4).toFixed(1)}
          </text>
        </g>
      ))}
      <text x="48" y="12" fill="var(--muted)" fontSize="10">
        {unit}
      </text>
      <path
        d={path("source")}
        stroke="var(--accent)"
        strokeWidth="2.5"
        fill="none"
      />
      <path
        d={path("received")}
        stroke="var(--amber)"
        strokeWidth="2"
        strokeDasharray="6 4"
        fill="none"
      />
      {[0, 5, 10, 15].map((t) => (
        <text
          key={t}
          x={48 + t * 48}
          y="195"
          textAnchor="middle"
          fill="var(--muted)"
          fontSize="11"
        >
          {t - 15}s
        </text>
      ))}
    </svg>
  );
};

export const DriveLab = observer(({ store, policy, globalMs, setPolicy }) => {
  const [target, setTarget] = useState("speed");
  const [fault, setFault] = useState("silence");
  const [duration, setDuration] = useState(8);
  const [manual, setManual] = useState(false);
  const [speed, setSpeed] = useState(72);
  const [steering, setSteering] = useState(0);
  const [points, setPoints] = useState([]);
  const [ambient, setAmbient] = useState(22);
  const [windSpeed, setWindSpeed] = useState(0);
  const [windDirection, setWindDirection] = useState("head");
  const [vehicleOn, setVehicleOn] = useState(true);

  useEffect(() => {
    if (store.connected) store.setVehiclePower(vehicleOn);
  }, [store, store.connected, vehicleOn]);

  useEffect(() => {
    if (store.connected)
      store.setEnvironment(ambient, windSpeed, windDirection);
  }, [store, store.connected, ambient, windSpeed, windDirection]);

  useEffect(() => {
    setPoints([]);
    const timer = setInterval(() => {
      const source = store.truth[target];
      if (!store.connected || source === undefined) return;
      const time = performance.now();
      setPoints((old) => [
        ...old.filter((p) => p.time >= time - CHART_WINDOW_MS),
        { time, source, received: store.snapshot[target]?.value ?? null },
      ]);
    }, SAMPLE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [store, target]);

  useEffect(() => {
    if (store.connected) store.drive(manual, speed, steering);
  }, [store, store.connected, manual, speed, steering]);

  const isFaultActive = store.connected && store.activeFault !== "nominal";
  const selected = SCENARIOS.find((s) => s.fault === fault);
  const handleRunFault = () => store.inject(fault, target, duration * 1000);
  const handleLoadPreset = (preset) => {
    setFault(preset.fault);
    setTarget(preset.target);
    setDuration(preset.duration);
  };

  return (
    <Box className={`drive-lab ${simulatorStyles['drive-lab']}`}>
      <Box className={`security-intro ${simulatorStyles['security-intro']}`}>
        <p>
          Observe how communication disturbances affect the values presented by the vehicle
          dashboard.
        </p>
      </Box>
      <Box component="section" className="panel security-primary">
        <Box className={`security-workbench ${simulatorStyles['security-workbench']}`}>
          <Box className={`security-scene ${simulatorStyles['security-scene']}`}>
            <DrivingScene
              truth={store.truth}
              vehicle={store.vehicle}
              vehicleOn={vehicleOn}
              onToggleVehicle={() => setVehicleOn((previous) => !previous)}
              snapshot={store.snapshot}
              now={store.now}
              connected={store.connected}
              manual={manual}
              fault={store.activeFault}
              target={isFaultActive ? store.faultTarget : target}
              policy={policy}
              globalMs={globalMs}
              setPolicy={setPolicy}
            />
          </Box>
          <Box className={`security-controls ${simulatorStyles['security-controls']}`}>
            <Box className="eyebrow">
              <Crosshair size={14} /> SCENARIO BUILDER
            </Box>
            <Typography component="h3" variant="inherit">
              Inject a communication fault
            </Typography>
            <Box className={`scenario-grid security-fault-options ${simulatorStyles['scenario-grid']}`}>
              {SCENARIOS.map((s) => (
                <ButtonBase
                  disableRipple
                  key={s.fault}
                  aria-pressed={fault === s.fault}
                  className={withSimulatorStyles(`scenario-option ${fault === s.fault ? 'selected' : ''}`)}
                  onClick={() => setFault(s.fault)}
                  disabled={isFaultActive || store.pendingFault}
                >
                  <strong>{s.title}</strong>
                  <span>{s.description}</span>
                </ButtonBase>
              ))}
            </Box>
            {fault !== 'disconnect' && (
              <>
                <label className={`stack-label ${simulatorStyles['stack-label']}`}>
                  Target signal
                  <Select
                    size="small"
                    value={target}
                    disabled={isFaultActive || store.pendingFault}
                    onChange={(e) => setTarget(e.target.value)}
                  >
                    {keys.map((k) => (
                      <MenuItem key={k} value={k}>
                        {signals[k].label}
                      </MenuItem>
                    ))}
                  </Select>
                </label>
                <label>Duration · {duration} seconds</label>
                <Slider
                  aria-label="Fault duration in seconds"
                  min={2}
                  max={30}
                  value={duration}
                  disabled={isFaultActive || store.pendingFault}
                  onChange={(_, value) => setDuration(value)}
                />
              </>
            )}
            {fault === 'disconnect' && (
              <p>The connection stays closed until you reconnect manually.</p>
            )}
            <Tooltip
              title={
                fault === 'disconnect'
                  ? 'Closes the WebSocket. Reconnect manually using the sidebar.'
                  : 'Runs the selected fault against the current target signal for the chosen duration.'
              }
            >
              <span>
                <Button
                  fullWidth
                  variant="contained"
                  startIcon={<Zap size={15} />}
                  loading={store.pendingFault || isFaultActive}
                  disabled={!store.connected || isFaultActive}
                  onClick={handleRunFault}
                >
                  Run {selected.title}
                </Button>
              </span>
            </Tooltip>
            <p role="status">
              {isFaultActive
                ? `Fault active: ${store.activeFault} · ${Math.max(0, (store.faultEnd - store.now) / 1000).toFixed(1)} s remaining`
                : store.connected
                  ? 'Ready to run a scenario.'
                  : 'Connection closed. Use Reconnect in the sidebar.'}
            </p>
            <details className={`security-details ${simulatorStyles['security-details']}`}>
              <summary>Quick demonstrations</summary>
              <Box className={`scenario-grid security-presets ${simulatorStyles['scenario-grid']}`}>
                {PRESETS.map((preset) => (
                  <ButtonBase
                    disableRipple
                    key={preset.title}
                    className={`scenario-option ${simulatorStyles['scenario-option']}`}
                    disabled={isFaultActive || store.pendingFault}
                    onClick={() => handleLoadPreset(preset)}
                  >
                    <strong>{preset.title}</strong>
                    <span>Load settings</span>
                  </ButtonBase>
                ))}
              </Box>
            </details>
            <details className={`security-details ${simulatorStyles['security-details']}`} open>
              <summary>Driving controls</summary>
              <Box className="actions drive-actions">
                <Button
                  variant={!manual ? 'contained' : 'outlined'}
                  onClick={() => setManual(false)}
                >
                  Automatic drive
                </Button>
                <Button variant={manual ? 'contained' : 'outlined'} onClick={() => setManual(true)}>
                  Manual control
                </Button>
              </Box>
              <label>Target speed · {speed} km/h</label>
              <Slider
                aria-label="Target speed"
                disabled={!manual || !vehicleOn}
                value={speed}
                min={0}
                max={150}
                onChange={(_, value) => setSpeed(value)}
              />
              <label>Steering · {steering}°</label>
              <Slider
                aria-label="Steering angle"
                disabled={!manual || !vehicleOn}
                value={steering}
                min={-30}
                max={30}
                onChange={(_, value) => setSteering(value)}
              />
              <p>Manual controls change the server's synthetic measurements, not a real vehicle.</p>
            </details>
            <details className={`security-details ${simulatorStyles['security-details']}`}>
              <summary>Environmental conditions</summary>
              <label>Ambient temperature · {ambient}°C</label>
              <Slider
                aria-label="Ambient temperature"
                min={-20}
                max={45}
                value={ambient}
                onChange={(_, value) => setAmbient(value)}
              />
              <label>Wind speed · {windSpeed} km/h</label>
              <Slider
                aria-label="Wind speed"
                min={0}
                max={80}
                value={windSpeed}
                onChange={(_, value) => setWindSpeed(value)}
              />
              <label className={`stack-label ${simulatorStyles['stack-label']}`}>
                Wind direction
                <Select
                  size="small"
                  value={windDirection}
                  onChange={(event) => setWindDirection(event.target.value)}
                >
                  <MenuItem value="head">Headwind</MenuItem>
                  <MenuItem value="tail">Tailwind</MenuItem>
                  <MenuItem value="cross">Crosswind</MenuItem>
                </Select>
              </label>
              <p>
                Illustrative aerodynamic and thermal model. Changes affect live generated telemetry,
                not controlled experiments.
              </p>
            </details>
          </Box>
        </Box>
      </Box>
      <Box className={`security-explanation ${simulatorStyles['security-explanation']}`} aria-label="How to interpret the simulator">
        <Box>
          <span>01</span>
          <Box>
            <strong>Generated value</strong>
            <p>Current synthetic source measurement.</p>
          </Box>
        </Box>
        <Box>
          <span>02</span>
          <Box>
            <strong>Last received value</strong>
            <p>Latest measurement delivered to the browser.</p>
          </Box>
        </Box>
        <Box>
          <span>03</span>
          <Box>
            <strong>Dashboard decision</strong>
            <p>Value shown or withheld by the active policy.</p>
          </Box>
        </Box>
      </Box>
      <Box component="section" className="panel">
        <Box className="eyebrow">
          <Activity size={16} /> LIVE SIGNAL INSPECTOR
        </Box>
        <Typography component="h2" variant="inherit">
          {signals[target].label} · last 15 seconds
        </Typography>
        <Box className={`inspector-values ${simulatorStyles['inspector-values']}`}>
          <Box>
            <small>SIMULATED REFERENCE</small>
            <strong>
              {store.truth[target]?.toFixed(1) ?? 'N/A'} {signals[target].unit}
            </strong>
          </Box>
          <Box>
            <small>LAST RECEIVED</small>
            <strong>
              {store.snapshot[target]?.value.toFixed(1) ?? 'N/A'} {signals[target].unit}
            </strong>
          </Box>
          <Box>
            <small>MEASUREMENT AGE</small>
            <strong>
              {store.snapshot[target]
                ? Math.max(0, store.now - store.snapshot[target].sourceMs).toFixed(0)
                : 'N/A'}{' '}
              ms
            </strong>
          </Box>
        </Box>
        <SignalChart points={points} unit={signals[target].unit} />
        <Box className={`chart-legend ${simulatorStyles['chart-legend']}`}>
          <span>━ Simulated reference</span>
          <span>┄ Last received measurement</span>
        </Box>
        <p>
          <Radio size={13} /> The reference feed bypasses fault injection for observation only.
          Monitoring policies use the received measurements, not the reference feed.
        </p>
        <Typography variant="body2">
          Next expected update is estimated from the last received source timestamp and nominal
          period; delivery and value changes are not guaranteed.
        </Typography>
        <Box className="scroll">
          <table>
            <thead>
              <tr>
                <th>Signal</th>
                <th>Reference</th>
                <th>Received</th>
                <th>Age</th>
                <th>Period</th>
                <th>Next expected update</th>
                <th>Sequence</th>
              </tr>
            </thead>
            <tbody>
              {keys.map((k) => (
                <tr key={k} className={withSimulatorStyles(k === target ? 'selected-row' : '')}>
                  <td>
                    <ButtonBase
                      disableRipple
                      className={`signal-link ${simulatorStyles['signal-link']}`}
                      onClick={() => setTarget(k)}
                      disabled={isFaultActive}
                    >
                      {signals[k].label}
                    </ButtonBase>
                  </td>
                  <td>{store.truth[k]?.toFixed(1) ?? 'N/A'}</td>
                  <td>{store.snapshot[k]?.value.toFixed(1) ?? 'N/A'}</td>
                  <td>
                    {store.snapshot[k]
                      ? `${Math.max(0, store.now - store.snapshot[k].sourceMs).toFixed(0)} ms`
                      : 'N/A'}
                  </td>
                  <td>{signals[k].period} ms</td>
                  <td>
                    {!store.connected || !store.snapshot[k]
                      ? 'N/A'
                      : store.now - store.snapshot[k].sourceMs >= signals[k].period
                        ? 'Overdue'
                        : `~${Math.ceil(signals[k].period - Math.max(0, store.now - store.snapshot[k].sourceMs))} ms`}
                  </td>
                  <td>{store.snapshot[k]?.sequence ?? 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Box>
      </Box>
      <SessionTimeline store={store} />
      <details className={`panel security-advanced ${simulatorStyles['security-advanced']}`}>
        <summary>Advanced diagnostics · network and session replay</summary>
        <Box className={`security-advanced-content ${simulatorStyles['security-advanced-content']}`}>
          <NetworkExplorer store={store} />
          <ReplayLab store={store} />
        </Box>
      </details>
    </Box>
  );
});
