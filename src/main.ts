import { provideAppInitializer, inject } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import {
  RouteReuseStrategy,
  provideRouter,
  withPreloading,
  PreloadAllModules,
} from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline, trashOutline } from 'ionicons/icons';

addIcons({ addOutline, trashOutline });

import { routes } from './app/app.routes';
import { AppComponent } from './app/app.component';
import { FeatureFlagsService } from './app/core/services/feature-flags.service';
import { TASK_REPOSITORY } from './app/features/tasks/domain/task-repository.token';
import { LocalTaskRepository } from './app/features/tasks/infrastructure/local-task.repository';

bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular(),
    provideRouter(routes, withPreloading(PreloadAllModules)),
    { provide: TASK_REPOSITORY, useClass: LocalTaskRepository },
    // Firebase Remote Config (si está configurado en environment).
    provideAppInitializer(async () => {
      await inject(FeatureFlagsService).loadRemoteConfig();
    }),
  ],
});
