import type { Task } from './task.entity';

export type CategoryFilter = 'all' | string;

export function filterTasksByCategory(
  tasks: Task[],
  filter: CategoryFilter
): Task[] {
  if (filter === 'all') {
    return tasks;
  }
  return tasks.filter((t) => t.category === filter);
}

export function distinctCategories(tasks: Task[]): string[] {
  return [...new Set(tasks.map((t) => t.category))]
    .filter(Boolean)
    .sort();
}

export function mergePresetAndStoredCategories(
  tasks: Task[],
  presets: readonly string[]
): string[] {
  const set = new Set<string>([...presets]);
  tasks.forEach((t) => {
    if (t.category) {
      set.add(t.category);
    }
  });
  return Array.from(set).sort();
}
