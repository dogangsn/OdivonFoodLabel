import { Component, inject, signal } from '@angular/core';
import { email, FormField, form, required, submit } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { AuthStore } from '../../core/auth/auth-store';
import { LanguageSelector } from '../../shared/ui/language-selector';

@Component({
  selector: 'app-forgot-password-page',
  imports: [FormField, RouterLink, LanguageSelector],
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
        <a
          routerLink="/login"
          class="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white/90 px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs transition hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700/80 dark:bg-slate-900/90 dark:text-slate-200 dark:hover:text-indigo-400"
        >
          <span class="material-symbols-rounded directional-icon !text-base" aria-hidden="true">arrow_back</span>
          Girişe dön
        </a>
        <app-language-selector />
      </div>

      <section
        class="odv-rise relative z-10 mx-auto my-8 w-full max-w-[440px] overflow-hidden rounded-3xl border border-slate-200/80 bg-white/95 shadow-2xl shadow-slate-900/8 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/95 dark:shadow-black/50"
        aria-labelledby="reset-title"
      >
        <div class="h-1.5 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400"></div>
        <div class="p-7 sm:p-9">
          <span
            class="grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/25"
          >
            <span class="material-symbols-rounded !text-3xl" aria-hidden="true">lock_reset</span>
          </span>
          <h1 id="reset-title" class="mb-2 mt-5 text-2xl font-black tracking-tight sm:text-3xl">
            Şifrenizi sıfırlayın
          </h1>
          <p class="mb-6 text-xs leading-5 text-slate-500 dark:text-slate-400 sm:text-sm sm:leading-6">
            Hesabınızla eşleşen adrese tek kullanımlık, güvenli bir sıfırlama bağlantısı gönderilir.
          </p>

          @if (sent()) {
            <div
              role="status"
              class="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold leading-5 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200 sm:text-sm"
            >
              <span class="material-symbols-rounded !text-xl shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true"
                >mark_email_read</span
              >
              <span>Bu adrese ait bir hesap varsa bağlantıyı gönderdik. Gelen kutunuzu ve spam klasörünü kontrol edin.</span>
            </div>
          } @else {
            <form class="space-y-4" (submit)="send($event)">
              <label class="block">
                <span class="odv-label">E-posta adresi</span>
                <div class="relative">
                  <span
                    class="material-symbols-rounded pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 !text-[18px] text-slate-400"
                    aria-hidden="true"
                    >mail</span
                  >
                  <input
                    class="odv-input ps-10"
                    type="email"
                    placeholder="ad.soyad@sirketiniz.com"
                    autocomplete="email"
                    [formField]="resetForm.email"
                  />
                </div>
              </label>

              @if (error()) {
                <div
                  role="alert"
                  class="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-200"
                >
                  <span class="material-symbols-rounded !text-base shrink-0 mt-0.5" aria-hidden="true">error</span>
                  <span>{{ error() }}</span>
                </div>
              }

              <button class="odv-btn-primary w-full justify-center" type="submit" [disabled]="busy()">
                @if (busy()) {
                  <span class="material-symbols-rounded animate-spin !text-lg" aria-hidden="true">progress_activity</span>
                  <span>Gönderiliyor…</span>
                } @else {
                  <span>Sıfırlama bağlantısı gönder</span>
                  <span class="material-symbols-rounded directional-icon !text-lg" aria-hidden="true">arrow_forward</span>
                }
              </button>
            </form>
          }
        </div>
      </section>

      <footer class="relative z-10 text-center text-[11px] text-slate-400">
        Odivon güvenli bulut altyapısı · KVKK uyumlu
      </footer>
    </main>
  `,
})
export class ForgotPasswordPage {
  readonly model = signal({ email: '' });
  readonly resetForm = form(this.model, (p) => {
    required(p.email);
    email(p.email);
  });
  readonly busy = signal(false);
  readonly sent = signal(false);
  readonly error = signal('');
  private readonly auth = inject(AuthStore);
  send(event: Event): void {
    event.preventDefault();
    submit(this.resetForm, async () => {
      this.busy.set(true);
      this.error.set('');
      try {
        await this.auth.resetPassword(this.model().email);
        this.sent.set(true);
      } catch {
        this.error.set('Bağlantı istenemedi. Biraz sonra tekrar deneyin.');
      } finally {
        this.busy.set(false);
      }
    });
  }
}
