import { useState } from 'react';
import { FeatureErrorBoundary } from '../../../shared/ui/feature-error-boundary';

function CrashOnDemand({ crash }: { crash: boolean }) {
  if (crash) throw new Error('The report widget failed during render.');
  return <p className="notice notice-success">The report widget is healthy.</p>;
}

export function ErrorLabPage() {
  const [crash, setCrash] = useState(false);
  const [boundaryVersion, setBoundaryVersion] = useState(0);
  return (
    <>
      <p className="eyebrow">Lab 05 · Error boundaries</p>
      <h1 className="page-title">Contain a rendering failure</h1>
      <p className="lead">Trigger a render-time error inside a feature boundary. The shell stays usable, and recovery clears the condition before resetting the boundary.</p>
      <section className="demo-panel">
        <div className="panel-head"><div><h2>Report widget boundary</h2><p>One failure domain inside a larger page.</p></div></div>
        <div className="panel-body">
          <button className="button" type="button" onClick={() => setCrash(true)}>Trigger render failure</button>
          <FeatureErrorBoundary key={boundaryVersion} fallback={(error) => (
            <div className="notice notice-error" role="alert">
              <strong>Widget isolated.</strong><p>{error.message}</p>
              <button className="button" type="button" onClick={() => { setCrash(false); setBoundaryVersion((version) => version + 1); }}>Recover widget</button>
            </div>
          )}>
            <CrashOnDemand crash={crash} />
          </FeatureErrorBoundary>
        </div>
      </section>
      <p className="muted">An Error Boundary does not handle event-handler or arbitrary async errors. Those need explicit error handling.</p>
    </>
  );
}
