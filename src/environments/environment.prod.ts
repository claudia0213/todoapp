import type { FirebaseWebConfig } from './environment.interface';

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
