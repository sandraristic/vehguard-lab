export function buildPlan(config, mode) {
    const base = { ...config };
    const scenarios = [
        ['replay', 'speed'], ['replay', 'battery'], ['silence', 'speed'], ['silence', 'battery'],
        ['jitter', 'speed'], ['jitter', 'battery'], ['disconnect', 'speed'],
    ];
    const configurations = mode === 'single' ? [base] : mode === 'suite'
        ? scenarios.map(([fault, target]) => ({ ...base, fault, target }))
        : mode === 'delay' ? ['speed', 'battery'].flatMap(target => [1.4, 2, 3].map(delayFactor => ({ ...base, fault: 'jitter', target, delayFactor })))
            : ['speed', 'battery'].flatMap(target => [[1500, 3], [300, 3], [4500, 3], [1500, 2], [1500, 5]].map(([globalMs, multiplier]) => ({
                ...base, fault: 'replay', target, globalMs, multiplier,
            })));
    return configurations.map((item, index) => ({ ...item, configurationId: `${mode}-${index + 1}` }));
}
