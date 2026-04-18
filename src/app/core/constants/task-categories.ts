/** Valores por defecto al crear una tarea (puedes ampliarlos si quieres). */
export const TASK_CATEGORY_PRESETS = [
  'general',
  'trabajo',
  'personal',
] as const;

export type TaskCategoryPreset = (typeof TASK_CATEGORY_PRESETS)[number];
