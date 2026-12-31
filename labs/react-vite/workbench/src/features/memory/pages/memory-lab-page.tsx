import { useEffect, useState } from 'react';

function IntentionallyLeakySubscription() {
  useEffect(() => {
    const handleResize = () => { document.documentElement.dataset.leakDemoWidth = String(window.innerWidth); };
    window.addEventListener('resize', handleResize);
    // Intentionally missing cleanup. Controlled leak demonstration only.
  }, []);
  return <p className="notice notice-error">Mounted: this example intentionally retains a window listener after unmount.</p>;
}

function CorrectSubscription() {
  useEffect(() => {
    const handleResize = () => { document.documentElement.dataset.fixedDemoWidth = String(window.innerWidth); };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  return <p className="notice notice-success">Mounted: this listener is removed during cleanup.</p>;
}

export function MemoryLabPage() {
  const [showLeaky, setShowLeaky] = useState(false);
  const [showFixed, setShowFixed] = useState(false);
  return (
    <>
      <p className="eyebrow">Lab 07 · Memory diagnosis</p>
      <h1 className="page-title">Find the listener that outlives its component</h1>
      <p className="lead">Mount and unmount each example, repeat the journey, then inspect listener counts and retained objects in Chrome DevTools.</p>
      <section className="demo-panel">
        <div className="panel-head"><div><h2>Compare cleanup behaviour</h2><p>Use only for local learning; do not copy the leaky component.</p></div></div>
        <div className="panel-body two-column">
          <article className="info-card"><h3>Leaky listener</h3><button className="button" type="button" onClick={() => setShowLeaky((visible) => !visible)}>{showLeaky ? 'Unmount leaky example' : 'Mount leaky example'}</button>{showLeaky && <IntentionallyLeakySubscription />}</article>
          <article className="info-card"><h3>Cleaned-up listener</h3><button className="button" type="button" onClick={() => setShowFixed((visible) => !visible)}>{showFixed ? 'Unmount fixed example' : 'Mount fixed example'}</button>{showFixed && <CorrectSubscription />}</article>
        </div>
      </section>
      <ol className="steps">
        <li>Open DevTools → Memory and take a baseline heap snapshot.</li>
        <li>Mount and unmount the leaky example several times.</li>
        <li>Take another snapshot; inspect retaining paths and event listeners.</li>
        <li>Repeat with the fixed example, then compare retained objects.</li>
      </ol>
    </>
  );
}
