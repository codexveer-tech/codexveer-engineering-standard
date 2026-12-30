import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { TaskInputSchema, type TaskInput } from '../model/task-schema';
import { Button } from '../../../shared/ui/button';

type CreateTaskFormProps = {
  onCreate: (input: TaskInput) => Promise<void>;
};

export function CreateTaskForm({ onCreate }: CreateTaskFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TaskInput>({
    resolver: zodResolver(TaskInputSchema),
    defaultValues: { title: '' },
  });

  async function submit(values: TaskInput) {
    await onCreate(values);
    reset();
  }

  return (
    <form className="task-form" onSubmit={handleSubmit(submit)} noValidate>
      <div style={{ flex: 1 }}>
        <label className="sr-only" htmlFor="new-task">New task</label>
        <input
          id="new-task"
          className="input"
          placeholder="Add a task to the demo..."
          autoComplete="off"
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? 'new-task-error' : undefined}
          {...register('title')}
        />
        {errors.title && <p id="new-task-error" className="error-text">{errors.title.message}</p>}
      </div>
      <Button className="button" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Adding…' : 'Add task'}
      </Button>
    </form>
  );
}
