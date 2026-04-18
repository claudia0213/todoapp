import { Inject, Injectable } from '@angular/core';
import {
  BehaviorSubject,
  Observable,
  combineLatest,
  distinctUntilChanged,
  map,
  shareReplay,
} from 'rxjs';
import { TASK_CATEGORY_PRESETS } from '../../../core/constants/task-categories';
import {
  type CategoryFilter,
  distinctCategories,
  filterTasksByCategory,
  mergePresetAndStoredCategories,
} from '../domain/category-filter';
import { TASK_REPOSITORY } from '../domain/task-repository.token';
import type { TaskRepositoryPort } from '../domain/task-repository.port';
import { createNewTask, type Task } from '../domain/task.entity';

/** Casos de uso de tareas: estado reactivo, orquestación y filtros (la persistencia va al puerto). */
@Injectable({
  providedIn: 'root',
})
export class TaskService {
  private readonly tasksSubject = new BehaviorSubject<Task[]>(
    this.repository.loadAll()
  );

  private readonly categoryFilterSubject = new BehaviorSubject<CategoryFilter>(
    'all'
  );

  readonly tasks$ = this.tasksSubject.asObservable();

  readonly hasTasks$: Observable<boolean> = this.tasks$.pipe(
    map((tasks) => tasks.length > 0),
    distinctUntilChanged(),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  readonly categoryFilter$: Observable<CategoryFilter> =
    this.categoryFilterSubject.asObservable();

  readonly filteredTasks$: Observable<Task[]> = combineLatest([
    this.tasks$,
    this.categoryFilter$,
  ]).pipe(
    map(([tasks, cat]) => filterTasksByCategory(tasks, cat)),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  readonly distinctCategories$: Observable<string[]> = this.tasks$.pipe(
    map((tasks) => distinctCategories(tasks)),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  readonly filterSegmentCategories$: Observable<string[]> = this.tasks$.pipe(
    map((tasks) =>
      mergePresetAndStoredCategories(tasks, TASK_CATEGORY_PRESETS)
    ),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  constructor(
    @Inject(TASK_REPOSITORY) private readonly repository: TaskRepositoryPort
  ) {}

  getAll(): Task[] {
    return [...this.tasksSubject.value];
  }

  getById(id: string): Task | undefined {
    return this.tasksSubject.value.find((t) => t.id === id);
  }

  setCategoryFilter(filter: CategoryFilter): void {
    this.categoryFilterSubject.next(filter);
  }

  create(input: Omit<Task, 'id' | 'createdAt'>): Task {
    const task = createNewTask(input);
    const next = [...this.tasksSubject.value, task];
    this.persist(next);
    return task;
  }

  update(
    id: string,
    changes: Partial<Omit<Task, 'id' | 'createdAt'>>
  ): Task | null {
    const tasks = this.tasksSubject.value;
    const index = tasks.findIndex((t) => t.id === id);
    if (index === -1) {
      return null;
    }
    const updated: Task = { ...tasks[index], ...changes };
    const next = [...tasks];
    next[index] = updated;
    this.persist(next);
    return updated;
  }

  delete(id: string): boolean {
    const tasks = this.tasksSubject.value;
    const next = tasks.filter((t) => t.id !== id);
    if (next.length === tasks.length) {
      return false;
    }
    this.persist(next);
    return true;
  }

  private persist(tasks: Task[]): void {
    this.tasksSubject.next(tasks);
    if (tasks.length === 0) {
      this.categoryFilterSubject.next('all');
    }
    this.repository.saveAll(tasks);
  }
}

export type { CategoryFilter } from '../domain/category-filter';
