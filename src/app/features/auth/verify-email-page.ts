import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthStore } from '../../core/auth/auth-store';
import { LanguageSelector } from '../../shared/ui/language-selector';

@Component({
  selector: 'app-verify-email-page',
  imports: [LanguageSelector],
  template: `
    <main class="relative flex min-h-screen flex-col justify-between overflow-hidden bg-slate-50 p-5 text-slate-900 dark:bg-[#0b1120] dark:text-white sm:p-8">
      <div
        class="pointer-events-none absolute -end-24 -top-24 size-72 rounded-full bg-indigo-500/15 blur-3xl"
        aria-hidden="true"
      ></div>
      <div
        class="pointer-events-none absolute -bottom-24 -start-24 size-72 rounded-full bg-violet-500/10 blur-3xl"
        aria-hidden="true"
      ></div>

      <div class="relative z-10 flex items-center justify-between">
        <div class="flex items-center gap-2.5">
          <span
            class="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/25"
          >
            <span class="material-symbols-rounded !text-lg" aria-hidden="true">nutrition</span>
          </span>
          <strong class="text-sm font-black">Odivon FoodLabel</strong>
        </div>
        <app-language-selector />
      </div>

      <section
        class="odv-rise relative z-10 mx-auto my-8 w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200/80 bg-white/95 shadow-2xl shadow-slate-900/10 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/95 dark:shadow-black/50"
        aria-labelledby="verify-title"
      >
        <div class="h-1.5 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400"></div>

        <div class="p-7 text-center sm:p-10">
          <span
            class="mx-auto grid size-16 place-items-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25"
          >
            <span class="material-symbols-rounded !text-3xl" aria-hidden="true">mark_email_unread</span>
          </span>

          <span
            class="mt-5 inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-amber-700 dark:border-amber-900/70 dark:bg-amber-950/50 dark:text-amber-300"
          >
            <span class="size-1.5 animate-pulse rounded-full bg-amber-500"></span>
            E-posta doğrulaması bekleniyor
          </span>

          <h1 id="verify-title" class="mb-2 mt-4 text-2xl font-black tracking-tight sm:text-3xl">
            E-posta adresinizi doğrulayın
          </h1>

          <p class="mx-auto max-w-md text-xs leading-5 text-slate-500 dark:text-slate-400 sm:text-sm sm:leading-6">
            Panele erişmeden önce hesabınızın güvenliği için gönderilen doğrulama bağlantısını onaylamanız gerekiyor.
          </p>

          @if (auth.session(); as session) {
            <div
              class="mx-auto mt-5 flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50 p-3.5 text-start dark:border-slate-800 dark:bg-slate-800/50"
            >
              <span
                class="grid size-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300"
              >
                <span class="material-symbols-rounded" aria-hidden="true">mail</span>
              </span>
              <div class="min-w-0 flex-1">
                <strong class="block truncate text-xs font-extrabold text-slate-900 dark:text-white sm:text-sm">
                  {{ session.email }}
                </strong>
                <span class="block truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {{ session.name }}
                  @if (session.tenantName) {
                    · {{ session.tenantName }}
                  }
                </span>
              </div>
              <span class="odv-badge-warning">Doğrulanmadı</span>
            </div>
          }

          @if (message()) {
            <div
              role="status"
              class="mt-5 flex items-start gap-2 rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-start text-xs font-semibold text-indigo-800 dark:border-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-200"
            >
              <span class="material-symbols-rounded !text-base shrink-0 mt-0.5" aria-hidden="true">info</span>
              <span>{{ message() }}</span>
            </div>
          }

          @if (error()) {
            <div
              role="alert"
              class="mt-5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-start text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200"
            >
              <span class="material-symbols-rounded !text-base shrink-0 mt-0.5" aria-hidden="true">error</span>
              <span>{{ error() }}</span>
            </div>
          }

          <div class="mt-6 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              class="odv-btn-primary justify-center"
              [disabled]="busy()"
              (click)="check()"
            >
              <span
                class="material-symbols-rounded !text-lg"
                [class.animate-spin]="busy()"
                aria-hidden="true"
                >refresh</span
              >
              <span>Doğrulamayı kontrol et</span>
            </button>
            <button
              type="button"
              class="odv-btn-outline justify-center"
              [disabled]="busy() || cooldown() > 0"
              (click)="resend()"
            >
              <span class="material-symbols-rounded !text-lg" aria-hidden="true">send</span>
              <span>{{ cooldown() ? cooldown() + ' sn sonra gönder' : 'E-postayı yeniden gönder' }}</span>
            </button>
          </div>

          <p class="mb-0 mt-5 text-[11px] text-slate-400">
            E-postayı göremiyorsanız spam / gereksiz klasörünü kontrol edin.
          </p>

          <button
            type="button"
            class="mt-5 text-xs font-bold text-slate-500 transition hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400"
            (click)="logout()"
          >
            Farklı hesapla giriş yap
          </button>
        </div>
      </section>

      <footer class="relative z-10 text-center text-[11px] text-slate-400">
        Odivon güvenli bulut altyapısı · KVKK uyumlu
      </footer>
    </main>
  `,
})
export class VerifyEmailPage {
  readonly auth = inject(AuthStore);
  readonly busy = signal(false);
  readonly message = signal('');
  readonly error = signal('');
  readonly cooldown = signal(0);
  private readonly router = inject(Router);
  private timer?: ReturnType<typeof setInterval>;

  async check() {
    this.busy.set(true);
    this.error.set('');
    try {
      if (await this.auth.refreshVerification()) await this.router.navigateByUrl('/overview');
      else
        this.message.set(
          'Doğrulama henüz görünmüyor. E-postadaki bağlantıya tıkladıktan sonra tekrar kontrol edin.',
        );
    } catch {
      this.error.set('Doğrulama durumu alınamadı.');
    } finally {
      this.busy.set(false);
    }
  }

  async resend() {
    this.busy.set(true);
    this.error.set('');
    try {
      await this.auth.resendVerification();
      this.message.set('Yeni doğrulama e-postası gönderildi. Gelen kutunuzu kontrol edin.');
      this.cooldown.set(60);
      this.timer = setInterval(() => {
        this.cooldown.update((v) => Math.max(0, v - 1));
        if (!this.cooldown() && this.timer) clearInterval(this.timer);
      }, 1000);
    } catch {
      this.error.set('E-posta yeniden gönderilemedi.');
    } finally {
      this.busy.set(false);
    }
  }

  logout() {
    this.auth.logout();
    void this.router.navigateByUrl('/login');
  }
}
