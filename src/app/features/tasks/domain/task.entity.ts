/** Entidad de dominio: tarea de la lista To-Do. */
export interface Task {
  id: string;
  title: string;
  completed: boolean;
  category: string;
  createdAt: Date;
}

export function createNewTask(
  input: Omit<Task, 'id' | 'createdAt'>
): Task {
  return {
    ...input,
    id: crypto.randomUUID(),
    createdAt: new Date(),
  };
}
