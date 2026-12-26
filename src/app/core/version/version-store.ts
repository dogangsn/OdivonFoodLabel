import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';
import { FirebaseIdentity } from '../auth/firebase-identity';
import { PASSWORD_PAGE_PATH } from '../auth/password-links';
import { BUILD_INFO } from './build-info';

export interface RemoteVersion {
  version: string;
  buildId?: string;
  commit?: string;
  releasedAt?: string;
  forceLogout?: boolean;
  releaseNotes?: string[];
}

export const VERSION_STORAGE_KEY = 'odivon:food-label:client_version';
const THEME_KEY = 'odivon:theme';
const LANG_KEY = 'odivon:preferred_lang';

@Injectable({ providedIn: 'root' })
export class VersionStore {
  private readonly document = inject(DOCUMENT);
  private readonly identity = inject(FirebaseIdentity);
  private timer: number | undefined;

  readonly current = BUILD_INFO;
  readonly remote = signal<RemoteVersion | null>(null);
  readonly updateRequired = signal(false);
  readonly modalVisible = signal(false);
  readonly updating = signal(false);
  readonly checking = signal(false);
  readonly lastCheckedAt = signal<Date | null>(null);

  start(): void {
    if (this.timer) return;
    void this.syncLocalVersion();
    void this.check();
    this.timer = window.setInterval(() => void this.check(), 60_000);
    this.document.addEventListener('visibilitychange', () => {
      if (this.document.visibilityState === 'visible') void this.check();
    });
    window.addEventListener('focus', () => void this.check());
  }

  /**
   * Detects when the browser loaded a newer committed version than the one stored in localStorage.
   * When a version change is detected, wipes cookies, session/local storage and redirects to /login.
   */
  async syncLocalVersion(): Promise<boolean> {
    // Whoever opened a password link must be able to finish; the next page load does the clean-up.
    if (window.location.pathname.startsWith(PASSWORD_PAGE_PATH)) return false;
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(VERSION_STORAGE_KEY);
    } catch {
      return false;
    }

    if (!stored) {
      try {
        localStorage.setItem(VERSION_STORAGE_KEY, this.current.version);
      } catch {
        /* storage unavailable */
      }
      return false;
    }

    if (stored === this.current.version) {
      return false;
    }

    await this.clearClientSession(this.current.version);
    this.navigateToLogin();
    return true;
  }

  async check(): Promise<boolean> {
    if (this.checking()) return this.updateRequired();
    this.checking.set(true);
    try {
      const response = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' });
      if (!response.ok) return false;
      const value = (await response.json()) as RemoteVersion;
      this.remote.set(value);
      this.lastCheckedAt.set(new Date());
      const versionChanged = Boolean(value.version && value.version !== this.current.version);
      const buildChanged = Boolean(value.buildId && value.buildId !== this.current.buildId);
      if (versionChanged || buildChanged) {
        this.updateRequired.set(true);
        this.modalVisible.set(true);
        return true;
      }
      return false;
    } catch {
      /* Network errors should never disrupt the workspace. */
      return false;
    } finally {
      this.checking.set(false);
    }
  }

  requireUpdate(): void {
    this.updateRequired.set(true);
    this.modalVisible.set(true);
  }

  openModal(): void {
    this.modalVisible.set(true);
  }

  closeModal(): void {
    if (!this.updateRequired()) {
      this.modalVisible.set(false);
    }
  }

  /**
   * Clears all cookies, session/local storage, Firebase auth session, Service Workers and caches
   * (preserving theme and language preferences), then redirects cleanly to /login.
   */
  async applyUpdate(): Promise<void> {
    if (this.updating()) return;
    this.updating.set(true);

    try {
      await this.clearClientSession(this.remote()?.version ?? this.current.version);
    } finally {
      this.navigateToLogin();
    }
  }

  async clearClientSession(targetVersion: string): Promise<void> {
    let theme: string | null = null;
    let language: string | null = null;
    try {
      theme = localStorage.getItem(THEME_KEY);
      language = localStorage.getItem(LANG_KEY);
    } catch {
      /* storage unavailable */
    }

    try {
      await this.identity.logout();
    } catch {
      /* continue cleanup even if offline */
    }

    this.clearAllCookies();

    try {
      sessionStorage.clear();
    } catch {
      /* storage unavailable */
    }

    try {
      localStorage.clear();
      if (theme) localStorage.setItem(THEME_KEY, theme);
      if (language) localStorage.setItem(LANG_KEY, language);
      localStorage.setItem(VERSION_STORAGE_KEY, targetVersion);
    } catch {
      /* storage unavailable */
    }

    try {
      if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((reg) => reg.unregister()));
      }
      if (typeof window !== 'undefined' && 'caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((key) => caches.delete(key)));
      }
    } catch {
      /* ignore cache cleanup errors */
    }
  }

  clearAllCookies(): void {
    const raw = this.document.cookie;
    if (!raw) return;

    const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
    const pathname = typeof window !== 'undefined' ? window.location.pathname : '/';
    const paths = new Set<string>(['/', pathname]);
    const domains = new Set<string>(['']);
    if (hostname && hostname !== 'localhost' && !/^\d+(\.\d+){3}$/.test(hostname)) {
      domains.add(hostname);
      const parts = hostname.split('.');
      if (parts.length >= 2) {
        domains.add(`.${parts.slice(-2).join('.')}`);
      }
    }

    for (const entry of raw.split(';')) {
      const name = entry.split('=')[0]?.trim();
      if (!name) continue;
      for (const path of paths) {
        for (const domain of domains) {
          const domainPart = domain ? `; domain=${domain}` : '';
          this.document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0; path=${path}${domainPart}`;
        }
      }
    }
  }

  navigateToLogin(): void {
    if (typeof window !== 'undefined') {
      window.location.replace('/login?updated=1');
    }
  }
}
