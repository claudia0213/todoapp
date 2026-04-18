// Angular reemplaza este archivo por `environment.prod.ts` en build de producción.

import type { FirebaseWebConfig } from './environment.interface';

/** Pon aquí las claves de Firebase. Con `REPLACE_ME` no se arranca Remote Config. */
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
