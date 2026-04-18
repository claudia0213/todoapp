// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.

import type { FirebaseWebConfig } from './environment.interface';

/**
 * Sustituye por las credenciales de tu proyecto Firebase (Consola → Ajustes del proyecto).
 * Mientras `apiKey` sea el placeholder, Remote Config no se inicializa y los flags usan valores por defecto.
 */
export const environment = {
  production: false,
  firebase: {
    apiKey: 'REPLACE_ME',
    authDomain: 'REPLACE_ME.firebaseapp.com',
    projectId: 'REPLACE_ME',
    storageBucket: 'REPLACE_ME.appspot.com',
    messagingSenderId: 'REPLACE_ME',
    appId: '1:REPLACE_ME:web:REPLACE_ME',
  } satisfies FirebaseWebConfig,
};
