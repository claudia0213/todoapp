import type { Task } from './task.entity';

/** Puerto: persistencia de tareas (implementación en infraestructura). */
export interface TaskRepositoryPort {
  loadAll(): Task[];
  saveAll(tasks: Task[]): void;
}
