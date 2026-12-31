import { useCallback, useEffect, useState } from 'react';
import { listDrafts, saveDraft, type OfflineDraft } from '../storage/drafts-db';

export function OfflinePage() {
  const [drafts, setDrafts] = useState<OfflineDraft[]>([]);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('Loading local drafts…');

  const refresh = useCallback(async () => {
    try {
      const records = await listDrafts();
      setDrafts(records);
      setMessage(records.length === 0 ? 'No local drafts yet.' : 'Drafts are stored in IndexedDB.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not read local data.');
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function handleSave() {
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    const record = { id: crypto.randomUUID(), title: cleanTitle, updatedAt: new Date().toISOString() };
    try {
      await saveDraft(record);
      setTitle('');
      await refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not save the local draft.');
    }
  }

  return (
    <>
      <p className="eyebrow">Lab 08–09 · Offline data and PWA</p>
      <h1 className="page-title">Keep a local draft without inventing a second remote cache</h1>
      <p className="lead">This example stores local drafts in IndexedDB. The optional app-shell worker caches the shell and selected static assets; neither mechanism caches authenticated API responses.</p>
      <section className="demo-panel">
        <div className="panel-head"><div><h2>Local drafts</h2><p>IndexedDB · database version 1 · drafts object store</p></div></div>
        <div className="task-form">
          <label className="sr-only" htmlFor="draft-title">Draft title</label>
          <input id="draft-title" className="input" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Write a local note…" />
          <button className="button" type="button" onClick={() => void handleSave()}>Save draft</button>
        </div>
        <div className="panel-body">
          <p className="notice" role="status">{message}</p>
          <ul className="feature-list">{drafts.map((draft) => <li key={draft.id}>{draft.title}<small>{new Date(draft.updatedAt).toLocaleString()}</small></li>)}</ul>
        </div>
      </section>
      <div className="notice">PWA testing requires a production build and preview server. Open DevTools → Application to inspect the worker and Cache Storage.</div>
    </>
  );
}
