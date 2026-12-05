import { isPlatformBrowser } from '@angular/common';
import { DestroyRef, Injectable, PLATFORM_ID, inject, signal } from '@angular/core';

interface VisitorStoragePayload {
  totalVisits: number;
  dailyDate: string;
  dailyVisits: number;
  uniqueVisitorId: string;
  lastVisitedAt: string;
}

const STORAGE_KEY = 'finflow_nbfc_visitor_stats_v1';
const CHANNEL_NAME = 'finflow_nbfc_live_visitors';

@Injectable({ providedIn: 'root' })
export class VisitorCounterService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  readonly totalVisits = signal<number>(1);
  readonly todayVisits = signal<number>(1);
  readonly activeViewers = signal<number>(1);
  readonly lastVisitedAt = signal<string>(new Date().toISOString());
  readonly visitorId = signal<string>('local');

  private channel: BroadcastChannel | null = null;
  private readonly tabId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  private readonly activeTabIds = new Set<string>([this.tabId]);

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      this.recordVisit();
      this.setupLiveTabPresence();
    }
  }

  private todayKey(): string {
    return new Date().toISOString().slice(0, 10);
  }

  private createVisitorId(): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID().slice(0, 8).toUpperCase();
    }
    return Math.random().toString(36).slice(2, 10).toUpperCase();
  }

  recordVisit(): void {
    const today = this.todayKey();
    const nowIso = new Date().toISOString();

    let payload: VisitorStoragePayload = {
      totalVisits: 0,
      dailyDate: today,
      dailyVisits: 0,
      uniqueVisitorId: this.createVisitorId(),
      lastVisitedAt: nowIso,
    };

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<VisitorStoragePayload>;
        payload = {
          totalVisits: typeof parsed.totalVisits === 'number' ? parsed.totalVisits : 0,
          dailyDate: typeof parsed.dailyDate === 'string' ? parsed.dailyDate : today,
          dailyVisits: typeof parsed.dailyVisits === 'number' ? parsed.dailyVisits : 0,
          uniqueVisitorId:
            typeof parsed.uniqueVisitorId === 'string' && parsed.uniqueVisitorId
              ? parsed.uniqueVisitorId
              : this.createVisitorId(),
          lastVisitedAt: typeof parsed.lastVisitedAt === 'string' ? parsed.lastVisitedAt : nowIso,
        };
      }

      payload.totalVisits += 1;
      payload.dailyVisits = payload.dailyDate === today ? payload.dailyVisits + 1 : 1;
      payload.dailyDate = today;
      payload.lastVisitedAt = nowIso;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      payload.totalVisits = Math.max(1, payload.totalVisits + 1);
      payload.dailyVisits = Math.max(1, payload.dailyVisits + 1);
    }

    this.totalVisits.set(payload.totalVisits);
    this.todayVisits.set(payload.dailyVisits);
    this.visitorId.set(payload.uniqueVisitorId);
    this.lastVisitedAt.set(payload.lastVisitedAt);

    this.channel?.postMessage({
      type: 'SYNC',
      tabId: this.tabId,
      total: payload.totalVisits,
      today: payload.dailyVisits,
    });
  }

  private setupLiveTabPresence(): void {
    if (typeof BroadcastChannel === 'undefined') {
      return;
    }

    this.channel = new BroadcastChannel(CHANNEL_NAME);
    this.channel.onmessage = (
      event: MessageEvent<{ type: string; tabId: string; total?: number; today?: number }>,
    ) => {
      const msg = event.data;
      if (!msg?.tabId) return;

      if (msg.type === 'HELLO') {
        this.activeTabIds.add(msg.tabId);
        this.activeViewers.set(this.activeTabIds.size);
        this.channel?.postMessage({
          type: 'ACK',
          tabId: this.tabId,
          total: this.totalVisits(),
          today: this.todayVisits(),
        });
      } else if (msg.type === 'ACK') {
        this.activeTabIds.add(msg.tabId);
        this.activeViewers.set(this.activeTabIds.size);
      } else if (msg.type === 'BYE') {
        this.activeTabIds.delete(msg.tabId);
        this.activeViewers.set(Math.max(1, this.activeTabIds.size));
      } else if (msg.type === 'SYNC') {
        if (typeof msg.total === 'number') this.totalVisits.set(msg.total);
        if (typeof msg.today === 'number') this.todayVisits.set(msg.today);
      }
    };

    this.channel.postMessage({
      type: 'HELLO',
      tabId: this.tabId,
    });
    this.channel.postMessage({
      type: 'SYNC',
      tabId: this.tabId,
      total: this.totalVisits(),
      today: this.todayVisits(),
    });

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as Partial<VisitorStoragePayload>;
          if (typeof parsed.totalVisits === 'number') {
            this.totalVisits.set(parsed.totalVisits);
          }
          if (typeof parsed.dailyVisits === 'number') {
            this.todayVisits.set(parsed.dailyVisits);
          }
        } catch {
          // ignore invalid JSON
        }
      }
    };
    window.addEventListener('storage', onStorage);

    const onBeforeUnload = () => {
      this.channel?.postMessage({ type: 'BYE', tabId: this.tabId });
    };
    window.addEventListener('beforeunload', onBeforeUnload);

    this.destroyRef.onDestroy(() => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('beforeunload', onBeforeUnload);
      this.channel?.postMessage({ type: 'BYE', tabId: this.tabId });
      this.channel?.close();
    });
  }
}
