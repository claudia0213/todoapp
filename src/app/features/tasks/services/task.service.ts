import { Injectable } from '@angular/core';
import {
  BehaviorSubject,
  Observable,
  combineLatest,
  distinctUntilChanged,
  map,
  shareReplay,
} from 'rxjs';
import { TASK_CATEGORY_PRESETS } from '../../../core/constants/task-categories';
import { Task } from '../models/task.model';

const STORAGE_KEY = 'todoApp.tasks';

/** Filtro de lista: todas las tareas o una categoría concreta. */
export type CategoryFilter = 'all' | string;

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  private readonly tasksSubject = new BehaviorSubject<Task[]>(
    this.loadFromStorage()
  );

  private readonly categoryFilterSubject = new BehaviorSubject<CategoryFilter>(
    'all'
  );

  /** Lista completa (reactiva). */
  readonly tasks$ = this.tasksSubject.asObservable();

  /** Hay al menos una tarea (p. ej. para mostrar u ocultar el filtro por categoría). */
  readonly hasTasks$: Observable<boolean> = this.tasks$.pipe(
    map((tasks) => tasks.length > 0),
    distinctUntilChanged(),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  /** Filtro de categoría activo. */
  readonly categoryFilter$: Observable<CategoryFilter> =
    this.categoryFilterSubject.asObservable();

  /** Tareas visibles según el filtro (evita filtrar en cada plantilla). */
  readonly filteredTasks$: Observable<Task[]> = combineLatest([
    this.tasks$,
    this.categoryFilter$,
  ]).pipe(
    map(([tasks, cat]) =>
      cat === 'all' ? tasks : tasks.filter((t) => t.category === cat)
    ),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  /** Categorías distintas presentes en los datos. */
  readonly distinctCategories$: Observable<string[]> = this.tasks$.pipe(
    map((tasks) =>
      [...new Set(tasks.map((t) => t.category))].filter(Boolean).sort()
    ),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  /**
   * Opciones del filtro (segmento): siempre incluye los presets para que el filtro
   * sea usable aunque no haya tareas; añade cualquier categoría extra guardada.
   */
  readonly filterSegmentCategories$: Observable<string[]> = this.tasks$.pipe(
    map((tasks) => {
      const set = new Set<string>([...TASK_CATEGORY_PRESETS]);
      tasks.forEach((t) => {
        if (t.category) {
          set.add(t.category);
        }
      });
      return Array.from(set).sort();
    }),
    shareReplay({ bufferSize: 1, refCount: true })
  );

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
    const task: Task = {
      ...input,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    };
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
    this.saveToStorage(tasks);
  }

  private loadFromStorage(): Task[] {
    if (typeof localStorage === 'undefined') {
      return [];
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return [];
      }
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) {
        return [];
      }
      return parsed
        .map((item) => {
          try {
            return this.parseTask(item);
          } catch {
            return null;
          }
        })
        .filter((t): t is Task => t !== null);
    } catch {
      return [];
    }
  }

  private saveToStorage(tasks: Task[]): void {
    if (typeof localStorage === 'undefined') {
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // p. ej. cuota excedida o modo privado
    }
  }

  private parseTask(raw: unknown): Task {
    if (!raw || typeof raw !== 'object') {
      throw new Error('Tarea inválida');
    }
    const o = raw as Record<string, unknown>;
    const created = o['createdAt'];
    const createdAt =
      created instanceof Date
        ? created
        : new Date(
            typeof created === 'string' || typeof created === 'number'
              ? created
              : Date.now()
          );
    return {
      id: String(o['id'] ?? ''),
      title: String(o['title'] ?? ''),
      completed: Boolean(o['completed']),
      category: String(o['category'] ?? ''),
      createdAt,
    };
  }
}
