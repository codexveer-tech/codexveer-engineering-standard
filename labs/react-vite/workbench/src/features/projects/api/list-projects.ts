import { ProjectsSchema, type Project } from '../model/project-schema';

const demoPayload: unknown = [
  { id: 'project-1', name: 'Customer operations', status: 'active', updatedAt: '2026-12-30T11:20:00.000Z' },
  { id: 'project-2', name: 'Reporting refresh', status: 'paused', updatedAt: '2026-12-29T09:00:00.000Z' },
  { id: 'project-3', name: 'Knowledge base', status: 'active', updatedAt: '2026-12-27T14:35:00.000Z' },
];

function delay(signal: AbortSignal, milliseconds: number): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(signal.reason ?? new DOMException('Request aborted', 'AbortError'));
      return;
    }
    const timer = window.setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, milliseconds);
    function onAbort() {
      window.clearTimeout(timer);
      reject(signal.reason ?? new DOMException('Request aborted', 'AbortError'));
    }
    signal.addEventListener('abort', onAbort, { once: true });
  });
}

export async function listProjects(signal: AbortSignal): Promise<Project[]> {
  await delay(signal, 180);
  return ProjectsSchema.parse(demoPayload);
}
