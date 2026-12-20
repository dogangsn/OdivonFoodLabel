import { TestBed } from '@angular/core/testing';
import { FirebaseIdentity } from '../auth/firebase-identity';
import { VERSION_STORAGE_KEY, VersionStore } from './version-store';

describe('VersionStore', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    document.cookie = 'odv_test_session=abc123; path=/';
    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('stores current version on first visit without redirecting', async () => {
    const store = TestBed.inject(VersionStore);
    const navSpy = vi.spyOn(store, 'navigateToLogin').mockImplementation(() => {});

    const changed = await store.syncLocalVersion();
    expect(changed).toBe(false);
    expect(localStorage.getItem(VERSION_STORAGE_KEY)).toBe(store.current.version);
    expect(navSpy).not.toHaveBeenCalled();
  });

  it('clears cookies, session, and redirects to /login when version changes', async () => {
    const store = TestBed.inject(VersionStore);
    const identity = TestBed.inject(FirebaseIdentity);
    const logoutSpy = vi.spyOn(identity, 'logout').mockResolvedValue();
    const navSpy = vi.spyOn(store, 'navigateToLogin').mockImplementation(() => {});

    localStorage.setItem(VERSION_STORAGE_KEY, '0.9.9');
    localStorage.setItem('odivon:food-label:session', '{"email":"a@b.com"}');
    localStorage.setItem('odivon:theme', 'dark');
    localStorage.setItem('odivon:preferred_lang', 'en');
    sessionStorage.setItem('temp_token', 'xyz');
    document.cookie = 'odv_test_session=abc123; path=/';

    const changed = await store.syncLocalVersion();

    expect(changed).toBe(true);
    expect(logoutSpy).toHaveBeenCalled();
    expect(localStorage.getItem('odivon:food-label:session')).toBeNull();
    expect(sessionStorage.getItem('temp_token')).toBeNull();
    expect(document.cookie).not.toContain('odv_test_session=abc123');
    expect(localStorage.getItem('odivon:theme')).toBe('dark');
    expect(localStorage.getItem('odivon:preferred_lang')).toBe('en');
    expect(localStorage.getItem(VERSION_STORAGE_KEY)).toBe(store.current.version);
    expect(navSpy).toHaveBeenCalledTimes(1);
  });

  it('applyUpdate wipes cookies & storage and redirects to /login', async () => {
    const store = TestBed.inject(VersionStore);
    const identity = TestBed.inject(FirebaseIdentity);
    const logoutSpy = vi.spyOn(identity, 'logout').mockResolvedValue();
    const navSpy = vi.spyOn(store, 'navigateToLogin').mockImplementation(() => {});

    localStorage.setItem('odivon:food-label:session', '{"email":"a@b.com"}');
    localStorage.setItem('odivon:theme', 'light');
    document.cookie = 'odv_cookie=1; path=/';
    store.remote.set({ version: '1.0.1', buildId: 'next-build' });

    await store.applyUpdate();

    expect(logoutSpy).toHaveBeenCalled();
    expect(localStorage.getItem('odivon:food-label:session')).toBeNull();
    expect(document.cookie).not.toContain('odv_cookie=1');
    expect(localStorage.getItem('odivon:theme')).toBe('light');
    expect(localStorage.getItem(VERSION_STORAGE_KEY)).toBe('1.0.1');
    expect(navSpy).toHaveBeenCalledTimes(1);
  });
});
