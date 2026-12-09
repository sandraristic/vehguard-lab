import assert from 'node:assert/strict';

import { buildPlan } from '../lib/research/researchPlan.js';
import { createTrace } from '../lib/research/researchTrace.js';
import { scoreSignals } from '../lib/research/researchMetrics.js';

const config = {
  target: 'speed',
  fault: 'replay',
  repeats: 10,
  globalMs: 1500,
  multiplier: 3,
  referenceScale: 1,
  delayFactor: 1.4,
};

// Verify experimental plan sizes.
assert.equal(buildPlan(config, 'suite').length, 7);
assert.equal(buildPlan(config, 'sensitivity').length, 10);
assert.equal(buildPlan(config, 'delay').length, 6);

// Verify paired traces and controlled delivery delays.
for (const scenario of buildPlan(config, 'delay')) {
  const nominalTrace = createTrace('nominal', scenario.target, 123);

  const faultTrace = createTrace('jitter', scenario.target, 123, scenario.delayFactor);

  const nominalIndex = new Map(
    nominalTrace.map((entry) => [`${entry.sample.signal}:${entry.sample.sequence}`, entry]),
  );

  for (const entry of faultTrace) {
    const nominalEntry = nominalIndex.get(`${entry.sample.signal}:${entry.sample.sequence}`);

    assert.deepEqual(entry.sample, nominalEntry.sample);

    const isFaultActive =
      entry.sample.signal === scenario.target &&
      entry.sample.sourceMs >= 4000 &&
      entry.sample.sourceMs < 8000;

    const period = scenario.target === 'speed' ? 50 : 1000;

    const expectedDelay = isFaultActive ? period * scenario.delayFactor : 0;

    assert.equal(entry.due - nominalEntry.due, expectedDelay);
  }
}

// Create a controlled observation for metric verification.
const createObservation = (renderedAt, at, sourceMs, accepted) => ({
  renderedAt,
  at,
  sourceMs,
  accepted,
  signal: 'speed',
  policy: 'specific',
  sequence: 0,
  connected: true,
});

// Verify interval clipping, stale exposure and detection timing.
const observations = [
  createObservation(2990, 3010, 2950, true),
  createObservation(4100, 4300, 3900, true),
  createObservation(4300, 4500, 3900, false),
  createObservation(8010, 8030, 8000, true),
];

const rows = scoreSignals(config, 'replay', 123, observations);

const result = rows.find(
  (row) => row.signal === 'speed' && row.policy === 'specific' && row.evaluationScale === 1,
);

assert.equal(rows.length, 63);
assert.equal(result.exposure, 150);
assert.equal(result.freshTime, 80);
assert.equal(result.firstStaleMs, 4150);
assert.equal(result.firstWarningMs, 4300);
assert.equal(result.detectionLagMs, 150);
assert.equal(result.recoveryMs, 10);

console.log(
  'PASS plans, paired trace delays, interval clipping, stale exposure and timing example',
);
