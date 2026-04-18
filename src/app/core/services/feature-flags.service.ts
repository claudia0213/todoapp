import { Injectable, signal } from '@angular/core';
import { initializeApp } from 'firebase/app';
import {
  fetchAndActivate,
  getRemoteConfig,
  getValue,
} from 'firebase/remote-config';
import { environment } from '../../../environments/environment';

/** Flags remotos (Firebase). Ejemplo: `show_category_filter` en la consola. */
@Injectable({
  providedIn: 'root',
})
export class FeatureFlagsService {
  readonly showCategoryFilter = signal(true);

  async loadRemoteConfig(): Promise<void> {
    if (!this.isFirebaseConfigured()) {
      return;
    }
    try {
      const app = initializeApp(environment.firebase);
      const rc = getRemoteConfig(app);
      rc.settings.minimumFetchIntervalMillis = environment.production
        ? 3_600_000
        : 0;
      await fetchAndActivate(rc);
      const raw = getValue(rc, 'show_category_filter');
      this.showCategoryFilter.set(raw.asBoolean());
    } catch {
      this.showCategoryFilter.set(true);
    }
  }

  private isFirebaseConfigured(): boolean {
    const k = environment.firebase.apiKey;
    return Boolean(k && k !== 'REPLACE_ME');
  }
}
