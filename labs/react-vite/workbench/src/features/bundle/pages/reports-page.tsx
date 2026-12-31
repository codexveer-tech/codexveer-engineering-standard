import { Suspense, lazy } from 'react';

const HeavyReport = lazy(async () => {
  const module = await import('../components/heavy-report');
  return { default: module.HeavyReport };
});

export function ReportsPage() {
  return (
    <>
      <p className="eyebrow">Lab 02–03 · Lazy loading and tree shaking</p>
      <h1 className="page-title">Load expensive work only when requested</h1>
      <p className="lead">This route and its report widget are dynamically imported. Compare production output before and after changing the import, then inspect which exports are reachable.</p>
      <Suspense fallback={<p className="notice" role="status">Loading report module…</p>}><HeavyReport /></Suspense>
    </>
  );
}
