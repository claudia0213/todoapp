import { Injectable, signal } from '@angular/core';
import { initializeApp } from 'firebase/app';
import {
  fetchAndActivate,
  getRemoteConfig,
  getValue,
} from 'firebase/remote-config';
import { environment } from '../../../environments/environment';

/**
 * Feature flags vía Firebase Remote Config.
 * Parámetro en consola: `show_category_filter` (boolean, default true).
 */
@Injectable({
  providedIn: 'root',
})
export class FeatureFlagsService {
  /** Si es false, se oculta el filtro por categoría (UI más simple). */
  readonly showCategoryFilter = signal(true);

  /** Carga remota al arranque; si Firebase no está configurado, mantiene defaults. */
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
