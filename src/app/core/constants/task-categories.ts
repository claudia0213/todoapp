/** Categorías sugeridas al crear tareas (la prueba permite categorizar libremente). */
export const TASK_CATEGORY_PRESETS = [
  'general',
  'trabajo',
  'personal',
] as const;

export type TaskCategoryPreset = (typeof TASK_CATEGORY_PRESETS)[number];
