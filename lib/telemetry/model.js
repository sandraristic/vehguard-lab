import { z } from 'zod';
export const signals = {
    speed: { label: 'Vehicle speed', unit: 'km/h', period: 50 },
    steering: { label: 'Steering angle', unit: '°', period: 50 },
    acceleration: { label: 'Acceleration', unit: 'm/s²', period: 100 },
    assist: { label: 'Driving assistance', unit: '', period: 100 },
    battery: { label: 'Battery charge', unit: '%', period: 1000 },
    temperature: { label: 'Battery temperature', unit: '°C', period: 1000 },
    range: { label: 'Estimated range', unit: 'km', period: 2000 }
};
export const keys = Object.keys(signals);
export const policies = ['connection', 'global', 'specific'];
export const names = { connection: 'Connection only', global: 'Global timeout', specific: 'Signal-specific' };
export const sampleSchema = z.object({
    signal: z.enum(['speed', 'steering', 'acceleration', 'assist', 'battery', 'temperature', 'range']),
    value: z.number().finite(),
    sourceMs: z.number().finite().nonnegative(),
    sequence: z.number().int().nonnegative()
});
export function valid(policy, s, now, connected, globalMs) {
    if (!connected || !s)
        return false;
    if (policy === 'connection')
        return true;
    return now - s.sourceMs <= (policy === 'global' ? globalMs : signals[s.signal].period * 3);
}
export const faults = ['nominal', 'jitter', 'silence', 'replay', 'disconnect'];
export function valueAt(k, t) {
    const x = t / 1000;
    return ({
        speed: 72 + 18 * Math.sin(x / 4),
        steering: 12 * Math.sin(x / 2),
        acceleration: 1.2 * Math.cos(x / 4),
        assist: 1,
        battery: 84 - x * .006,
        temperature: 32 + 2 * Math.sin(x / 10),
        range: 328 - x * .03
    })[k];
}
