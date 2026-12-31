import { useDeferredValue, useOptimistic, useState, useTransition } from 'react';

const starterItems = ['Feature boundaries', 'State snapshots', 'Effect cleanup', 'Stable keys'];

export function ReactPatternsPage() {
  const [items, setItems] = useState(starterItems);
  const [search, setSearch] = useState('');
  const [isPending, startTransition] = useTransition();
  const deferredSearch = useDeferredValue(search);
  const [optimisticItems, addOptimisticItem] = useOptimistic<string[], string>(
    items,
    (currentItems, nextItem) => [...currentItems, nextItem],
  );
  const visibleItems = optimisticItems.filter((item) => item.toLowerCase().includes(deferredSearch.toLowerCase()));

  async function addItem(formData: FormData) {
    const title = String(formData.get('title') ?? '').trim();
    if (!title) return;
    addOptimisticItem(title);
    await new Promise((resolve) => window.setTimeout(resolve, 350));
    startTransition(() => setItems((current) => [...current, title]));
  }

  return (
    <>
      <p className="eyebrow">Lab 04 · Modern React</p>
      <h1 className="page-title">Keep urgent interactions responsive</h1>
      <p className="lead">The search input stays urgent while the list uses a deferred value. Adding a note demonstrates optimistic UI inside a form Action.</p>
      <section className="demo-panel">
        <div className="panel-head"><div><h2>React mental-model playground</h2><p>Search and add notes to observe pending UI.</p></div></div>
        <div className="task-form">
          <label className="sr-only" htmlFor="item-search">Filter notes</label>
          <input id="item-search" className="input" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Filter notes…" />
          <span className="muted" aria-live="polite">{isPending ? 'Updating…' : 'Ready'}</span>
        </div>
        <form className="task-form" action={addItem}>
          <label className="sr-only" htmlFor="new-note">New note</label>
          <input className="input" id="new-note" name="title" placeholder="Add a learning note…" />
          <button className="button" type="submit">Add note</button>
        </form>
        <ul className="feature-list" aria-live="polite">{visibleItems.map((item, index) => <li key={item + '-' + index}>{item}</li>)}</ul>
      </section>
      <div className="two-column">
        <article className="info-card"><h2>useDeferredValue</h2><p>The rendered list may briefly lag behind the newest keystroke. This is not a network debounce.</p></article>
        <article className="info-card"><h2>useOptimistic</h2><p>The new row appears during the Action. Confirmed items become authoritative after async work completes.</p></article>
      </div>
    </>
  );
}
