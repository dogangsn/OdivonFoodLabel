import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthStore } from '../../core/auth/auth-store';
import { PasswordLinks, passwordErrorStatus } from '../../core/auth/password-links';
import { LanguageSelector } from '../../shared/ui/language-selector';

/** Opened by the password links in our e-mails: `/sifre-belirle?kod=…`. */
@Component({
  selector: 'app-set-password-page',
  imports: [RouterLink, LanguageSelector],
  template: `
    <main
      class="relative flex min-h-screen flex-col justify-between overflow-hidden bg-slate-50 p-5 text-slate-900 dark:bg-[#0b1120] dark:text-white sm:p-8"
    >
      <div
        class="pointer-events-none absolute -end-24 -top-24 size-72 rounded-full bg-indigo-500/15 blur-3xl"
        aria-hidden="true"
      ></div>
      <div
        class="pointer-events-none absolute -bottom-24 -start-24 size-72 rounded-full bg-violet-500/10 blur-3xl"
        aria-hidden="true"
      ></div>
      <div class="relative z-10 flex items-center justify-end"><app-language-selector /></div>
      <section
        class="odv-rise relative z-10 mx-auto my-8 w-full max-w-[440px] overflow-hidden rounded-3xl border border-slate-200/80 bg-white/95 shadow-2xl shadow-slate-900/8 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/95 dark:shadow-black/50"
        aria-labelledby="password-title"
      >
        <div
          class="h-1.5 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400"
        ></div>
        <div class="p-7 sm:p-9">
          @switch (state()) {
            @case ('loading') {
              <p
                class="mb-6 text-xs leading-5 text-slate-500 dark:text-slate-400 sm:text-sm sm:leading-6"
                role="status"
              >
                Bağlantınız kontrol ediliyor…
              </p>
            }
            @case ('form') {
              <span
                class="grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/25"
                ><span class="material-symbols-rounded !text-3xl" aria-hidden="true"
                  >key</span
                ></span
              >
              <h1
                id="password-title"
                class="mb-2 mt-5 text-2xl font-black tracking-tight sm:text-3xl"
              >
                @if (purpose() === 'setup') {
                  Şifrenizi belirleyin
                } @else {
                  Yeni şifrenizi belirleyin
                }
              </h1>
              <p
                class="mb-6 text-xs leading-5 text-slate-500 dark:text-slate-400 sm:text-sm sm:leading-6"
              >
                @if (purpose() === 'setup') {
                  Hesabınızı kullanmaya başlamak için bir şifre belirleyin.
                } @else {
                  Yeni şifrenizi yazın, kaldığınız yerden devam edin.
                }
              </p>
              <form class="space-y-4" (submit)="save($event)" novalidate>
                <div>
                  <label class="odv-label" for="account">Hesabınız</label>
                  <input
                    id="account"
                    class="odv-input opacity-70"
                    type="email"
                    autocomplete="username"
                    readonly
                    [value]="email()"
                  />
                </div>
                <div>
                  <label class="odv-label" for="new-password">Yeni şifre</label>
                  <div class="relative">
                    <input
                      #field
                      id="new-password"
                      class="odv-input pe-12"
                      [type]="visible() ? 'text' : 'password'"
                      autocomplete="new-password"
                      maxlength="128"
                      aria-describedby="password-hint"
                      [attr.aria-invalid]="tooShort() ? 'true' : null"
                      [value]="password()"
                      (input)="password.set(field.value)"
                    />
                    <button
                      type="button"
                      class="odv-icon-btn absolute end-1 top-1/2 -translate-y-1/2"
                      [attr.aria-label]="visible() ? 'Şifreyi gizle' : 'Şifreyi göster'"
                      [attr.aria-pressed]="visible()"
                      (click)="visible.set(!visible())"
                    >
                      <span class="material-symbols-rounded !text-[20px]" aria-hidden="true">{{
                        visible() ? 'visibility_off' : 'visibility'
                      }}</span>
                    </button>
                  </div>
                  <p
                    id="password-hint"
                    class="mt-1.5 text-xs text-slate-500 dark:text-slate-400"
                    [class.text-rose-600]="tooShort()"
                  >
                    En az 8 karakter kullanın.
                  </p>
                </div>
                @if (error()) {
                  <div
                    role="alert"
                    class="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-200"
                  >
                    {{ error() }}
                  </div>
                }
                <button
                  class="odv-btn-primary w-full justify-center"
                  type="submit"
                  [disabled]="busy()"
                >
                  {{ busy() ? 'Kaydediliyor…' : 'Kaydet ve giriş yap' }}
                </button>
                @if (purpose() === 'reset') {
                  <p class="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                    Bu e-postayla girdiğiniz diğer Odivon ürünlerinde de yeni şifreniz geçerli olur.
                  </p>
                }
              </form>
            }
            @case ('invalid') {
              <span
                class="grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/25"
                ><span class="material-symbols-rounded !text-3xl" aria-hidden="true"
                  >link_off</span
                ></span
              >
              <div role="alert">
                <h1
                  id="password-title"
                  class="mb-2 mt-5 text-2xl font-black tracking-tight sm:text-3xl"
                >
                  Bu bağlantı artık geçerli değil
                </h1>
                <p
                  class="mb-6 text-xs leading-5 text-slate-500 dark:text-slate-400 sm:text-sm sm:leading-6"
                >
                  Süresi dolmuş veya daha önce kullanılmış. Şifrenizi zaten belirlediyseniz giriş
                  yapabilirsiniz.
                </p>
              </div>
              <a class="odv-btn-primary w-full justify-center" routerLink="/forgot-password"
                >Yeni bağlantı iste</a
              >
              <a
                class="mt-4 block text-center text-xs font-bold text-indigo-600 dark:text-indigo-400"
                routerLink="/login"
                >Giriş yap</a
              >
            }
            @case ('failed') {
              <span
                class="grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/25"
                ><span class="material-symbols-rounded !text-3xl" aria-hidden="true"
                  >wifi_off</span
                ></span
              >
              <div role="alert">
                <h1
                  id="password-title"
                  class="mb-2 mt-5 text-2xl font-black tracking-tight sm:text-3xl"
                >
                  Bağlantı kontrol edilemedi
                </h1>
                <p
                  class="mb-6 text-xs leading-5 text-slate-500 dark:text-slate-400 sm:text-sm sm:leading-6"
                >
                  İnternet bağlantınızı kontrol edip tekrar deneyin.
                </p>
              </div>
              <button class="odv-btn-primary w-full justify-center" type="button" (click)="load()">
                Tekrar dene
              </button>
            }
            @case ('done') {
              <span
                class="grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/25"
                ><span class="material-symbols-rounded !text-3xl" aria-hidden="true"
                  >check_circle</span
                ></span
              >
              <div role="status">
                <h1
                  id="password-title"
                  class="mb-2 mt-5 text-2xl font-black tracking-tight sm:text-3xl"
                >
                  Şifreniz hazır
                </h1>
                <p
                  class="mb-6 text-xs leading-5 text-slate-500 dark:text-slate-400 sm:text-sm sm:leading-6"
                >
                  Yeni şifrenizle giriş yapabilirsiniz.
                </p>
              </div>
              <a class="odv-btn-primary w-full justify-center" routerLink="/login">Giriş yap</a>
            }
          }
        </div>
      </section>
      <footer class="relative z-10 text-center text-[11px] text-slate-400">
        Odivon güvenli bulut altyapısı · KVKK uyumlu
      </footer>
    </main>
  `,
})
export class SetPasswordPage {
  private readonly links = inject(PasswordLinks);
  private readonly auth = inject(AuthStore);
  private readonly router = inject(Router);

  readonly state = signal<'loading' | 'form' | 'invalid' | 'failed' | 'done'>('loading');
  readonly purpose = signal<'setup' | 'reset'>('reset');
  readonly email = signal('');
  readonly password = signal('');
  readonly visible = signal(false);
  readonly busy = signal(false);
  readonly tooShort = signal(false);
  readonly error = signal('');

  constructor() {
    void this.load();
  }

  async load(): Promise<void> {
    const code = this.links.code();
    if (!code) {
      this.state.set('invalid');
      return;
    }
    this.state.set('loading');
    try {
      const link = await this.links.check(code);
      if (!link.valid) {
        this.reject();
        return;
      }
      this.purpose.set(link.purpose);
      this.email.set(link.email);
      this.state.set('form');
    } catch {
      this.state.set('failed');
    }
  }

  async save(event: Event): Promise<void> {
    event.preventDefault();
    if (this.busy()) return;
    const password = this.password();
    this.error.set('');
    this.tooShort.set(password.length < 8);
    if (this.tooShort()) return;

    this.busy.set(true);
    try {
      const { email } = await this.links.complete(this.links.code(), password);
      this.links.forget();
      await this.enter(email, password);
    } catch (error) {
      const status = passwordErrorStatus(error);
      if (status === 410) this.reject();
      else
        this.error.set(
          status === 429
            ? 'Çok fazla deneme yapıldı. Biraz sonra tekrar deneyin.'
            : 'Şifre kaydedilemedi. Bağlantınızı kontrol edip tekrar deneyin.',
        );
    } finally {
      this.busy.set(false);
    }
  }

  private reject(): void {
    this.links.forget();
    this.state.set('invalid');
  }

  /** The password is saved by now: a failed sign-in must not look like a failed save. */
  private async enter(email: string, password: string): Promise<void> {
    try {
      await this.auth.signIn(email, password);
      await this.router.navigateByUrl('/overview', { replaceUrl: true });
    } catch {
      this.state.set('done');
    }
  }
}
