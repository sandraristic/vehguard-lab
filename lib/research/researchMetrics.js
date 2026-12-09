import { keys, policies } from '../telemetry/model.js';
import { faultStartMs, faultEndMs, warmupMs, durationMs, referenceBudgets } from './researchTrace.js';
// Offline reference sensitivity uses identical observed states, not a new policy execution.
export function scoreSignals(config, scenario, seed, observations) {
    const groups = new Map();
    for (const o of observations) {
        const key = `${o.policy}/${o.signal}`;
        let group = groups.get(key);
        if (!group) {
            group = [];
            groups.set(key, group);
        }
        group.push(o);
    }
    const results = [];
    for (const evaluationScale of [...new Set([0.75, 1, 1.25, config.referenceScale])]) {
        for (const policy of policies)
            for (const signal of keys) {
                const budget = referenceBudgets[signal] * evaluationScale;
                const affected = scenario !== 'nominal' && (scenario === 'disconnect' || signal === config.target);
                let exposure = 0, freshTime = 0, staleTime = 0, falseWarning = 0;
                let firstStaleMs = null, firstWarningMs = null;
                let firstFreshAfterFaultMs = null, recoveryMs = null;
                let firstStaleWarning = null, restorationAfterFreshMs = null;
                for (const o of groups.get(`${policy}/${signal}`) ?? []) {
                    if (o.sourceMs === null)
                        continue;
                    const start = Math.max(warmupMs, o.renderedAt);
                    const end = Math.min(durationMs, o.at);
                    if (end <= start)
                        continue;
                    const boundary = o.sourceMs + budget;
                    const fresh = Math.max(0, Math.min(end, boundary) - start);
                    const stale = end - start - fresh;
                    freshTime += fresh;
                    staleTime += stale;
                    if (o.accepted)
                        exposure += stale;
                    else
                        falseWarning += fresh;
                    if (!affected)
                        continue;
                    if (start < faultEndMs && end > faultStartMs) {
                        const a = Math.max(start, faultStartMs), b = Math.min(end, faultEndMs);
                        if (!o.accepted && a < b)
                            firstWarningMs ??= a;
                        if (Math.max(a, boundary) < b) {
                            firstStaleMs ??= Math.max(a, boundary);
                            if (!o.accepted)
                                firstStaleWarning ??= Math.max(a, boundary);
                        }
                    }
                    // First post-fault fresh sample represented in the DOM, then its acceptance.
                    if (o.sourceMs >= faultEndMs && start <= boundary && start >= faultEndMs) {
                        firstFreshAfterFaultMs ??= start;
                        if (o.accepted && (firstWarningMs !== null || firstStaleMs !== null)) {
                            recoveryMs ??= start - faultEndMs;
                            restorationAfterFreshMs ??= start - firstFreshAfterFaultMs;
                        }
                    }
                }
                results.push({ ...config, scenario, seed, policy, signal, evaluationScale, exposure, freshTime, staleTime, falseWarning,
                    freshBlockedPct: freshTime ? 100 * falseWarning / freshTime : null,
                    firstStaleMs, firstWarningMs,
                    warningOffsetMs: firstStaleMs !== null && firstWarningMs !== null ? firstWarningMs - firstStaleMs : null,
                    detectionLagMs: firstStaleMs !== null && firstStaleWarning !== null ? firstStaleWarning - firstStaleMs : null,
                    firstFreshAfterFaultMs, recoveryMs, restorationAfterFreshMs,
                });
            }
    }
    return results;
}
