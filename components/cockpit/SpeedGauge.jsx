const MAX_SPEED = 180;
const RADIUS = 110;
const CENTER_X = 160;
const CENTER_Y = 145;
const START_ANGLE = 135;
const SWEEP_ANGLE = 270;
const TICK_COUNT = 45;

function getPoint(fraction, radius = RADIUS) {
  const angle = ((START_ANGLE + fraction * SWEEP_ANGLE) * Math.PI) / 180;

  return {
    x: CENTER_X + radius * Math.cos(angle),
    y: CENTER_Y + radius * Math.sin(angle),
  };
}

function getArc(fraction) {
  const start = getPoint(0);
  const end = getPoint(fraction);
  const largeArcFlag = fraction > 2 / 3 ? 1 : 0;

  return `M ${start.x} ${start.y} A ${RADIUS} ${RADIUS} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`;
}

const BACKGROUND_ARC = getArc(1);

const TICKS = Array.from({ length: TICK_COUNT + 1 }, (_, index) => {
  const isMajor = index % 5 === 0;
  const fraction = index / TICK_COUNT;

  return {
    value: index * (MAX_SPEED / TICK_COUNT),
    isMajor,
    start: getPoint(fraction, 96),
    end: getPoint(fraction, isMajor ? 84 : 90),
    label: getPoint(fraction, 130),
  };
});

export function SpeedGauge({ speed }) {
  const fraction = Math.max(0, Math.min(1, (speed ?? 0) / MAX_SPEED));

  const showSpeedArc = speed != null && fraction > 0;

  return (
    <svg viewBox="0 0 320 290" width="100%" height={320} aria-hidden="true" focusable="false">
      <path
        d={BACKGROUND_ARC}
        fill="none"
        stroke="var(--edge)"
        strokeWidth={12}
        strokeLinecap="round"
      />

      {showSpeedArc && (
        <path
          d={getArc(fraction)}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={12}
          strokeLinecap="round"
        />
      )}

      {TICKS.map(({ value, isMajor, start, end, label }) => (
        <g key={value}>
          <line
            x1={start.x}
            y1={start.y}
            x2={end.x}
            y2={end.y}
            stroke={isMajor ? 'var(--muted)' : 'var(--edge)'}
            strokeWidth={isMajor ? 2 : 1}
          />

          {isMajor && (
            <text
              x={label.x}
              y={label.y}
              fill="var(--muted)"
              fontSize={10}
              textAnchor="middle"
              dominantBaseline="middle"
            >
              {value}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}
