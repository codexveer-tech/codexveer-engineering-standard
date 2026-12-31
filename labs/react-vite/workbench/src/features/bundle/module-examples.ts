export function formatMetric(value: number): string {
  return new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(value);
}

// Deliberately exported but not imported by the route: inspect the build after tree shaking.
export function unusedDiagnosticDump(value: unknown): string {
  return JSON.stringify(value, null, 2).repeat(8);
}
