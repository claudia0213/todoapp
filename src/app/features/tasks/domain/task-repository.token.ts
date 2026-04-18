import { InjectionToken } from '@angular/core';
import type { TaskRepositoryPort } from './task-repository.port';

export const TASK_REPOSITORY = new InjectionToken<TaskRepositoryPort>(
  'TASK_REPOSITORY'
);
