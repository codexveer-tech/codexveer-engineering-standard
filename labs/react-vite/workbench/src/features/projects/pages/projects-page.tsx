import { ProjectsTable } from '../components/projects-table';
import { useProjects } from '../queries/use-projects';

export function ProjectsPage() {
  const query = useProjects();
  return (
    <>
      <p className="eyebrow">Lab 01 · Feature-first architecture</p>
      <h1 className="page-title">A feature that owns its boundary</h1>
      <p className="lead">Trace route → query → API → Zod schema → accessible table. The demo adapter is local but still validates the untrusted payload at runtime.</p>
      <section className="demo-panel">
        <div className="panel-head"><div><h2>Projects</h2><p>Remote data stays in the TanStack Query cache.</p></div><span className="status status-active">Validated response</span></div>
        {query.isPending && <p className="notice" role="status">Loading projects…</p>}
        {query.isError && <div className="notice notice-error" role="alert"><p>Could not load projects.</p><button className="button" type="button" onClick={() => void query.refetch()}>Retry request</button></div>}
        {query.isSuccess && query.data.length === 0 && <p className="notice">No projects yet.</p>}
        {query.isSuccess && query.data.length > 0 && <ProjectsTable projects={query.data} />}
      </section>
    </>
  );
}
