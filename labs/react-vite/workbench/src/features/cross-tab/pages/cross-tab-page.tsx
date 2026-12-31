import { useCrossTabSync } from '../hooks/use-cross-tab-sync';

export function CrossTabPage() {
  const { supported, receivedCount, lastMessage, broadcastInvalidation } = useCrossTabSync();
  return (
    <>
      <p className="eyebrow">Lab 06 · Browser coordination</p>
      <h1 className="page-title">Send an invalidation hint to another tab</h1>
      <p className="lead">Open this route in two tabs of the same browser context. Send from one tab and watch the other validate the envelope and invalidate its own TanStack Query cache.</p>
      <section className="demo-panel">
        <div className="panel-head">
          <div><h2>BroadcastChannel protocol</h2><p>Only a versioned message ID and event type are shared.</p></div>
          <span className={supported ? 'status status-active' : 'status status-paused'} data-testid="channel-status">{supported ? 'BroadcastChannel ready' : 'BroadcastChannel unavailable'}</span>
        </div>
        <div className="panel-body">
          <button className="button" type="button" data-testid="broadcast-button" onClick={broadcastInvalidation}>Announce projects changed</button>
          <p className="notice" role="status" data-testid="received-message">{lastMessage}</p>
          <p className="muted">Messages received in this tab: <strong data-testid="received-count">{receivedCount}</strong></p>
        </div>
      </section>
      <p className="muted">No tokens or project records are broadcast. Each tab refetches from its own API boundary after invalidation.</p>
    </>
  );
}
