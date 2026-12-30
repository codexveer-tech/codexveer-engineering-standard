import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Circle, Search, Sparkles } from 'lucide-react';
import { parseAsString, useQueryState } from 'nuqs';
import { CreateTaskForm } from '../components/create-task-form';
import { createTask, listTasks, toggleTask } from '../api/tasks';
import type { TaskInput } from '../model/task-schema';

export function TasksPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useQueryState('q', parseAsString.withDefault(''));
  const tasksQuery = useQuery({
    queryKey: ['tasks', { search }],
    queryFn: ({ signal }) => listTasks(search, signal),
  });

  const createMutation = useMutation({
    mutationFn: (input: TaskInput) => createTask(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  });

  const toggleMutation = useMutation({
    mutationFn: (id: string) => toggleTask(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  });

  async function handleCreate(input: TaskInput) {
    await createMutation.mutateAsync(input);
  }

  const tasks = tasksQuery.data ?? [];
  const completedCount = tasks.filter((task) => task.completed).length;

  return (
    <>
      <section className="hero">
        <p className="eyebrow">Approved frontend baseline · Working example</p>
        <h1 className="page-title">A starter that teaches<br />the shape of the app.</h1>
        <p className="lead">
          One feature end to end: typed data, URL-backed search, a single query cache,
          validated forms and testable boundaries. Replace the demo adapter when your API is ready.
        </p>
      </section>

      <section className="demo-panel" aria-labelledby="tasks-heading">
        <div className="panel-head">
          <div>
            <h2 id="tasks-heading">Your task workspace</h2>
            <p>{completedCount} of {tasks.length} visible tasks completed</p>
          </div>
          <span className="portal-icon" aria-hidden="true"><Sparkles size={19} /></span>
        </div>

        <CreateTaskForm onCreate={handleCreate} />

        <div className="search-wrap">
          <Search size={18} aria-hidden="true" />
          <label className="sr-only" htmlFor="task-search">Search tasks</label>
          <input
            id="task-search"
            className="input"
            value={search}
            onChange={(event) => void setSearch(event.target.value || null)}
            placeholder="Search tasks — the query is reflected in the URL"
          />
        </div>

        {createMutation.isError && (
          <p className="error-text" role="alert">The task could not be added. Please try again.</p>
        )}
        {tasksQuery.isPending && <p className="status-line" role="status">Loading tasks…</p>}
        {tasksQuery.isError && (
          <p className="error-text" role="alert">Tasks could not be loaded. Check the data adapter.</p>
        )}

        {!tasksQuery.isPending && !tasksQuery.isError && tasks.length === 0 && (
          <div className="empty-state">
            {search ? 'No tasks match this search. Try another phrase.' : 'No tasks yet. Add the first one above.'}
          </div>
        )}

        <ul className="task-list">
          {tasks.map((task) => (
            <li className="task-row" key={task.id}>
              <label>
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleMutation.mutate(task.id)}
                  aria-label={`Mark ${task.title} as ${task.completed ? 'not complete' : 'complete'}`}
                />
                {task.completed
                  ? <CheckCircle2 size={18} aria-hidden="true" />
                  : <Circle size={18} aria-hidden="true" />}
                <span className={task.completed ? 'task-title task-complete' : 'task-title'}>{task.title}</span>
              </label>
            </li>
          ))}
        </ul>
        <div className="status-line">Search filters are shareable: try changing the query string in your browser.</div>
      </section>

      <div className="info-grid">
        <section className="info-card" id="architecture">
          <h3>Feature-first architecture</h3>
          <p>The task feature owns its schema, API adapter, form and screen. Other features should use a narrow public entry point.</p>
        </section>
        <section className="info-card">
          <h3>One remote-data cache</h3>
          <p>TanStack Query owns request lifecycle and cache identity. Parsed URL state participates in the query key.</p>
        </section>
        <section className="info-card" id="quality">
          <h3>Quality is part of the feature</h3>
          <p>Vitest, Testing Library, MSW and Playwright provide different levels of confidence. Run all checks before release.</p>
        </section>
      </div>
    </>
  );
}
