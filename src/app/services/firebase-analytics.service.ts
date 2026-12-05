import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { Analytics, getAnalytics, isSupported } from 'firebase/analytics';
import { FirebaseApp, getApps, initializeApp } from 'firebase/app';
import { firebaseConfig } from '../firebase.config';

@Injectable({ providedIn: 'root' })
export class FirebaseAnalyticsService {
  private readonly platformId = inject(PLATFORM_ID);

  private app: FirebaseApp | null = null;
  private analytics: Analytics | null = null;

  async init(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    try {
      this.app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
      if (await isSupported()) {
        this.analytics = getAnalytics(this.app);
      }
    } catch {
      // Ignore analytics initialization failures in restricted or test environments
    }
  }

  getApp(): FirebaseApp | null {
    return this.app;
  }

  getAnalyticsInstance(): Analytics | null {
    return this.analytics;
  }
}
