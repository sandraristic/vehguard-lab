export function summarize(values) {
    const sorted = [...values].filter(Number.isFinite).sort((a, b) => a - b);
    const n = sorted.length;
    if (!n)
        return null;
    const quantile = (q) => {
        const index = (n - 1) * q;
        const lower = Math.floor(index);
        return sorted[lower] + (sorted[Math.ceil(index)] - sorted[lower]) * (index - lower);
    };
    const mean = sorted.reduce((sum, value) => sum + value, 0) / n;
    const sd = n > 1 ? Math.sqrt(sorted.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (n - 1)) : null;
    // Approximate 95% normal interval; deliberately omitted for small samples.
    const half = n >= 30 && sd !== null ? 1.96 * sd / Math.sqrt(n) : null;
    return { n, mean, median: quantile(0.5), sd, min: sorted[0], max: sorted[n - 1], q1: quantile(0.25), q3: quantile(0.75), low: half === null ? null : mean - half, high: half === null ? null : mean + half };
}
