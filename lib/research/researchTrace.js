import { keys, signals, valueAt } from '../telemetry/model.js';
export const durationMs = 12000;
export const warmupMs = 3000;
export const faultStartMs = 4000;
export const faultEndMs = 8000;
// Independent, hypothetical dashboard service-level budgets, not automotive standards.
export const referenceBudgets = {
    speed: 250,
    steering: 200,
    acceleration: 450,
    assist: 500,
    battery: 2200,
    temperature: 2600,
    range: 4500,
};
export function createTrace(fault, target, seed, delayFactor = 1.4) {
    let state = seed >>> 0;
    const random = () => {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        return state / 4294967296;
    };
    const deliveries = [];
    for (const signal of keys) {
        const period = signals[signal].period;
        let previous;
        for (let t = 0; t <= durationMs; t += period) {
            // Draw even for dropped messages, keeping nominal and fault seeds paired.
            const jitter = Math.round(random() * period * 0.2);
            const active = t >= faultStartMs && t < faultEndMs;
            const fresh = { signal, value: valueAt(signal, t), sourceMs: t, sequence: t / period };
            if (active && (fault === 'disconnect' || (signal === target && fault === 'silence')))
                continue;
            const replay = active && signal === target && fault === 'replay' && previous;
            const sample = replay ? previous : fresh;
            if (!replay)
                previous = fresh;
            const extra = active && signal === target && fault === 'jitter' ? period * delayFactor : 0;
            const due = t + jitter + extra;
            if (due <= durationMs)
                deliveries.push({ due, sample });
        }
    }
    return deliveries.sort((a, b) => a.due - b.due);
}
export function connectedAt(fault, t) {
    return !(fault === 'disconnect' && t >= faultStartMs && t < faultEndMs);
}
