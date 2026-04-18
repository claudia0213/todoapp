import { Injectable } from '@angular/core';
import type { Task } from '../domain/task.entity';
import type { TaskRepositoryPort } from '../domain/task-repository.port';

const STORAGE_KEY = 'todoApp.tasks';

@Injectable()
export class LocalTaskRepository implements TaskRepositoryPort {
  loadAll(): Task[] {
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
            return this.parseRow(item);
          } catch {
            return null;
          }
        })
        .filter((t): t is Task => t !== null);
    } catch {
      return [];
    }
  }

  saveAll(tasks: Task[]): void {
    if (typeof localStorage === 'undefined') {
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      /* cuota, modo privado */
    }
  }

  private parseRow(raw: unknown): Task {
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
