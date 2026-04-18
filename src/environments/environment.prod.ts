import type { FirebaseWebConfig } from './environment.interface';

/** Misma forma que `environment.ts`; aquí van las claves de producción. */
export const environment = {
  production: true,
  firebase: {
    apiKey: 'REPLACE_ME',
    authDomain: 'REPLACE_ME.firebaseapp.com',
    projectId: 'REPLACE_ME',
    storageBucket: 'REPLACE_ME.appspot.com',
    messagingSenderId: 'REPLACE_ME',
    appId: '1:REPLACE_ME:web:REPLACE_ME',
  } satisfies FirebaseWebConfig,
};
