import { formatMetric } from '../module-examples';

const points = Array.from({ length: 2_000 }, (_, index) => ({
  id: index,
  value: Math.round(1_000 + Math.sin(index / 15) * 250 + index / 4),
}));

export function HeavyReport() {
  const total = points.reduce((sum, point) => sum + point.value, 0);
  return (
    <section className="info-card">
      <h2>Deferred report module</h2>
      <p>This module is loaded only when its route is visited.</p>
      <p><strong>{formatMetric(total)}</strong> aggregate units across {points.length.toLocaleString()} generated points.</p>
      <p className="muted">Inspect dist/assets after a build and locate the separate report chunk.</p>
    </section>
  );
}
