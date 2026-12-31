import { useQuery } from '@tanstack/react-query';
import { listProjects } from '../api/list-projects';

export function useProjects() {
  return useQuery({
    queryKey: ['projects'],
    queryFn: ({ signal }) => listProjects(signal),
    staleTime: 30_000,
  });
}
