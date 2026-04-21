/** Tipos mínimos: el paquete ionicons no expone `.d.ts` en esta resolución de módulo. */
declare module 'ionicons' {
  export function addIcons(icons: Record<string, unknown>): void;
}

declare module 'ionicons/icons' {
  export const addOutline: string;
  export const trashOutline: string;
}
