import type { Project } from '../model/project-schema';

export function ProjectsTable({ projects }: { projects: Project[] }) {
  return (
    <div className="table-wrap">
      <table>
        <caption className="sr-only">Projects and current status</caption>
        <thead><tr><th scope="col">Project</th><th scope="col">Status</th><th scope="col">Updated</th></tr></thead>
        <tbody>
          {projects.map((project) => (
            <tr key={project.id}>
              <th scope="row">{project.name}</th>
              <td><span className={'status status-' + project.status}>{project.status}</span></td>
              <td>{new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(project.updatedAt))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
