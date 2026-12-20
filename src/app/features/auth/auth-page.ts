import { Component, computed, inject, signal } from '@angular/core';
import {
  email,
  FormField,
  form,
  minLength,
  required,
  submit,
  validate,
} from '@angular/forms/signals';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthStore } from '../../core/auth/auth-store';
import { TranslatePipe } from '../../core/i18n/i18n';
import { pendingPartner, setPartnerCodeFromForm } from '../../core/partner/partner-code';
import { VersionStore } from '../../core/version/version-store';
import { PRODUCT } from '../../domain/product-manifest';
import { LanguageSelector } from '../../shared/ui/language-selector';

const THEME_KEY = 'odivon:theme';

@Component({
  selector: 'app-auth-page',
  imports: [FormField, RouterLink, TranslatePipe, LanguageSelector],
  template: `
    <main class="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#060916] dark:text-white lg:grid lg:grid-cols-[1.08fr_.92fr]">
      <!-- Left Showcase Panel (Desktop) -->
      <section
        aria-label="Odivon FoodLabel platform özeti"
        class="relative hidden overflow-hidden bg-[#060916] p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-14"
      >
        <!-- Ambient mesh glows & subtle dot grid -->
        <div
          class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.06)_1px,transparent_0)] [background-size:24px_24px]"
          aria-hidden="true"
        ></div>
        <div
          class="pointer-events-none absolute -start-28 -top-28 size-96 rounded-full bg-indigo-600/30 blur-3xl"
          aria-hidden="true"
        ></div>
        <div
          class="pointer-events-none absolute -bottom-24 end-0 size-96 rounded-full bg-fuchsia-600/20 blur-3xl"
          aria-hidden="true"
        ></div>
        <div
          class="pointer-events-none absolute end-24 top-1/3 size-64 rounded-full bg-emerald-500/10 blur-3xl"
          aria-hidden="true"
        ></div>

        <!-- Brand Header -->
        <div class="relative z-10 flex items-center justify-between gap-4">
          <div class="flex items-center gap-3.5">
            <span
              class="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-white shadow-lg shadow-indigo-500/30 ring-1 ring-white/20"
            >
              <span class="material-symbols-rounded !text-2xl" aria-hidden="true">nutrition</span>
            </span>
            <div>
              <strong class="block text-xl font-black tracking-tight text-white">Odivon</strong>
              <span class="block text-xs font-semibold text-indigo-200/80">{{ product.name }}</span>
            </div>
          </div>
          <span
            class="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-[11px] font-bold text-emerald-300 backdrop-blur-md"
          >
            <span class="size-2 animate-pulse rounded-full bg-emerald-400"></span>
            v{{ version.current.version }}
          </span>
        </div>

        <!-- Center Copy + Glassmorphic Live Compliance Preview Card -->
        <div class="relative z-10 my-auto max-w-xl py-8">
          <span
            class="inline-flex items-center gap-2 rounded-full border border-indigo-400/25 bg-indigo-500/15 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[.16em] text-indigo-200"
          >
            <span class="material-symbols-rounded !text-sm text-indigo-300" aria-hidden="true">verified_user</span>
            Gıda Etiketi Operasyon Merkezi
          </span>

          <h1 class="m-0 mt-5 text-4xl font-black leading-[1.12] tracking-tight text-white xl:text-5xl">
            Her ürünün içeriğini doğrulayın,
            <span class="bg-gradient-to-r from-indigo-300 via-purple-300 to-emerald-300 bg-clip-text text-transparent">
              her pazara güvenle çıkın.
            </span>
          </h1>

          <p class="mt-5 max-w-lg text-sm leading-6 text-slate-300 xl:text-base xl:leading-7">
            {{ product.promiseKey | t }}
          </p>

          <!-- Glassmorphic Mini Compliance Showcase Card -->
          <div
            class="mt-8 rounded-2xl border border-white/10 bg-white/[0.05] p-5 shadow-2xl shadow-black/40 backdrop-blur-xl"
          >
            <div class="flex items-center justify-between gap-3 border-b border-white/10 pb-3.5">
              <div class="flex items-center gap-2.5">
                <span class="grid size-9 place-items-center rounded-xl bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30">
                  <span class="material-symbols-rounded !text-xl" aria-hidden="true">sensors</span>
                </span>
                <div>
                  <strong class="block text-xs font-extrabold text-white">Canlı Mevzuat Uyum Radarı</strong>
                  <span class="block text-[11px] text-slate-400">TGK &amp; EU 1169/2011 · Otomatik alerjen taraması</span>
                </div>
              </div>
              <span class="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-300">
                %98 Hazır
              </span>
            </div>

            <div class="mt-4 grid grid-cols-3 gap-2.5">
              <div class="rounded-xl border border-white/[0.08] bg-white/[0.04] p-3">
                <span class="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Dil &amp; RTL</span>
                <strong class="mt-1 block text-lg font-black text-white">8 Dil</strong>
              </div>
              <div class="rounded-xl border border-white/[0.08] bg-white/[0.04] p-3">
                <span class="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Alerjen</span>
                <strong class="mt-1 block text-lg font-black text-white">14 Grup</strong>
              </div>
              <div class="rounded-xl border border-white/[0.08] bg-white/[0.04] p-3">
                <span class="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Denetim</span>
                <strong class="mt-1 block text-lg font-black text-emerald-300">%100 İz</strong>
              </div>
            </div>
          </div>
        </div>

        <!-- Bottom Trust Bar -->
        <div class="relative z-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-xs text-slate-400">
          <span class="inline-flex items-center gap-1.5">
            <span class="material-symbols-rounded !text-base text-emerald-400" aria-hidden="true">lock</span>
            Odivon güvenli bulut altyapısı · KVKK uyumlu
          </span>
          <span class="font-mono text-[11px] text-slate-500">foodlabel.odivon.com</span>
        </div>
      </section>

      <!-- Right Auth Form Panel -->
      <section
        class="relative flex min-h-screen flex-col justify-between overflow-hidden bg-slate-50 p-5 text-slate-900 dark:bg-[#0b1120] dark:text-white sm:p-8"
      >
        <!-- Subtle top ambient glow -->
        <div
          class="pointer-events-none absolute -end-24 -top-24 size-72 rounded-full bg-indigo-500/10 blur-3xl dark:bg-indigo-500/15"
          aria-hidden="true"
        ></div>

        <!-- Top Utility Bar -->
        <div class="relative z-10 flex items-center justify-between gap-3">
          <div class="flex items-center gap-2.5 lg:invisible">
            <span
              class="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/25"
            >
              <span class="material-symbols-rounded !text-lg" aria-hidden="true">nutrition</span>
            </span>
            <span class="leading-tight">
              <strong class="block text-sm font-black">Odivon</strong>
              <span class="block text-[10px] font-semibold text-slate-500 dark:text-slate-400">{{ product.name }}</span>
            </span>
          </div>

          <div class="flex items-center gap-2">
            <app-language-selector />
            <button
              type="button"
              class="odv-icon-btn !size-9 border border-slate-200/80 bg-white/90 shadow-xs dark:border-slate-700/80 dark:bg-slate-900/90"
              (click)="toggleTheme()"
              [attr.aria-label]="dark() ? 'Açık temaya geç' : 'Koyu temaya geç'"
              [attr.aria-pressed]="dark()"
            >
              <span class="material-symbols-rounded !text-[19px]" aria-hidden="true">
                {{ dark() ? 'light_mode' : 'dark_mode' }}
              </span>
            </button>
          </div>
        </div>

        <!-- Centered Auth Card -->
        <div class="relative z-10 mx-auto my-6 w-full max-w-[440px]">
          <div
            class="odv-rise overflow-hidden rounded-3xl border border-slate-200/80 bg-white/95 shadow-2xl shadow-slate-900/8 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/95 dark:shadow-black/50"
          >
            <!-- Signature Top Gradient Bar -->
            <div class="h-1.5 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400"></div>

            <div class="p-6 sm:p-8">
              <!-- Mode Switcher Pill -->
              <nav
                aria-label="Hesap işlemi seçimi"
                class="mb-6 grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800/80"
              >
                <a
                  routerLink="/login"
                  [attr.aria-current]="!isRegister ? 'page' : null"
                  class="rounded-xl py-2 text-center text-xs font-extrabold transition"
                  [class.bg-white]="!isRegister"
                  [class.dark:bg-slate-900]="!isRegister"
                  [class.text-indigo-600]="!isRegister"
                  [class.dark:text-indigo-400]="!isRegister"
                  [class.shadow-xs]="!isRegister"
                  [class.text-slate-500]="isRegister"
                  [class.dark:text-slate-400]="isRegister"
                >
                  Giriş Yap
                </a>
                <a
                  routerLink="/register"
                  [attr.aria-current]="isRegister ? 'page' : null"
                  class="rounded-xl py-2 text-center text-xs font-extrabold transition"
                  [class.bg-white]="isRegister"
                  [class.dark:bg-slate-900]="isRegister"
                  [class.text-indigo-600]="isRegister"
                  [class.dark:text-indigo-400]="isRegister"
                  [class.shadow-xs]="isRegister"
                  [class.text-slate-500]="!isRegister"
                  [class.dark:text-slate-400]="!isRegister"
                >
                  Hesap Oluştur
                </a>
              </nav>

              @if (versionUpdated && !isRegister) {
                <div
                  role="status"
                  class="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200"
                >
                  <span class="material-symbols-rounded !text-lg shrink-0" aria-hidden="true">verified</span>
                  <span>{{ 'auth.updatedNotice' | t }}</span>
                </div>
              }

              <div class="mb-6">
                <h2 class="m-0 text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                  {{ isRegister ? 'Çalışma alanınızı oluşturun' : 'Tekrar hoş geldiniz' }}
                </h2>
                <p class="mb-0 mt-1.5 text-xs font-medium leading-5 text-slate-500 dark:text-slate-400 sm:text-sm">
                  {{
                    isRegister
                      ? 'Ekibinizin etiket uyumluluk operasyonunu dakikalar içinde başlatın.'
                      : 'Operasyon merkezine güvenli erişim sağlamak için giriş yapın.'
                  }}
                </p>
              </div>

              <form class="space-y-4" (submit)="onSubmit($event)">
                @if (isRegister) {
                  <div class="grid gap-4 sm:grid-cols-2">
                    <label class="block">
                      <span class="odv-label">Ad soyad *</span>
                      <div class="relative">
                        <span
                          class="material-symbols-rounded pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 !text-[18px] text-slate-400"
                          aria-hidden="true"
                          >person</span
                        >
                        <input
                          class="odv-input ps-10"
                          placeholder="Adınız Soyadınız"
                          [formField]="authForm.name"
                          autocomplete="name"
                        />
                      </div>
                      @if (authForm.name().touched() && authForm.name().invalid()) {
                        <span class="mt-1 block text-xs font-medium text-rose-600 dark:text-rose-400"
                          >Ad soyad zorunludur.</span
                        >
                      }
                    </label>
                    <label class="block">
                      <span class="odv-label">Şirket adı</span>
                      <div class="relative">
                        <span
                          class="material-symbols-rounded pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 !text-[18px] text-slate-400"
                          aria-hidden="true"
                          >business</span
                        >
                        <input
                          class="odv-input ps-10"
                          placeholder="Örn. Anadolu Gıda"
                          [formField]="authForm.company"
                          autocomplete="organization"
                        />
                      </div>
                    </label>
                  </div>
                }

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
                      [formField]="authForm.email"
                      autocomplete="email"
                    />
                  </div>
                  @if (authForm.email().touched() && authForm.email().invalid()) {
                    <span class="mt-1 block text-xs font-medium text-rose-600 dark:text-rose-400"
                      >Geçerli bir e-posta girin.</span
                    >
                  }
                </label>

                <label class="block">
                  <div class="mb-1.5 flex items-center justify-between">
                    <span class="text-xs font-bold text-slate-600 dark:text-slate-300">Şifre</span>
                    @if (!isRegister) {
                      <a
                        routerLink="/forgot-password"
                        class="text-xs font-bold text-indigo-600 transition hover:text-indigo-500 hover:underline dark:text-indigo-400"
                        >Şifremi unuttum</a
                      >
                    }
                  </div>
                  <div class="relative">
                    <span
                      class="material-symbols-rounded pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 !text-[18px] text-slate-400"
                      aria-hidden="true"
                      >lock</span
                    >
                    <input
                      class="odv-input ps-10 pe-12"
                      [type]="showPassword() ? 'text' : 'password'"
                      placeholder="••••••••"
                      [formField]="authForm.password"
                      [autocomplete]="isRegister ? 'new-password' : 'current-password'"
                    />
                    <button
                      class="odv-icon-btn absolute end-1 top-1/2 !size-9 -translate-y-1/2"
                      type="button"
                      (click)="showPassword.update((v) => !v)"
                      [attr.aria-label]="showPassword() ? 'Şifreyi gizle' : 'Şifreyi göster'"
                    >
                      <span class="material-symbols-rounded !text-[19px]" aria-hidden="true">{{
                        showPassword() ? 'visibility_off' : 'visibility'
                      }}</span>
                    </button>
                  </div>

                  @if (isRegister && model().password.length > 0) {
                    <div class="mt-2 space-y-1">
                      <div class="grid grid-cols-4 gap-1.5" aria-hidden="true">
                        @for (step of [1, 2, 3, 4]; track step) {
                          <div
                            class="h-1 rounded-full transition-colors"
                            [class]="passwordStrength().score >= step ? passwordStrength().barClass : 'bg-slate-200 dark:bg-slate-700'"
                          ></div>
                        }
                      </div>
                      <span class="block text-[11px] font-semibold" [class]="passwordStrength().textClass">
                        Şifre gücü: {{ passwordStrength().label }}
                      </span>
                    </div>
                  }

                  @if (authForm.password().touched() && authForm.password().invalid()) {
                    <span class="mt-1 block text-xs font-medium text-rose-600 dark:text-rose-400">
                      {{
                        isRegister
                          ? 'En az 10 karakter; büyük/küçük harf, rakam ve sembol içermelidir.'
                          : 'Şifre en az 8 karakter olmalıdır.'
                      }}
                    </span>
                  }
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

                @if (isRegister) {
                  <label class="block">
                    <span class="odv-label">
                      Satış ortağı kodu
                      <span class="font-normal text-slate-400">(isteğe bağlı)</span>
                    </span>
                    <div class="relative">
                      <span
                        class="material-symbols-rounded pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 !text-[18px] text-slate-400"
                        aria-hidden="true"
                        >handshake</span
                      >
                      <input
                        class="odv-input ps-10 uppercase"
                        name="partnerCode"
                        autocomplete="off"
                        maxlength="16"
                        placeholder="Örn. PK7M2QXA"
                        aria-describedby="partner-code-hint"
                        [value]="partnerCode()"
                        (change)="setPartnerCode($any($event.target).value)"
                      />
                    </div>
                    <span id="partner-code-hint" class="odv-hint">
                      Sizi bir Odivon satış ortağı yönlendirdiyse kodunu yazın.
                    </span>
                  </label>

                  <label
                    class="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50 p-3 text-xs leading-5 dark:border-slate-800 dark:bg-slate-800/60"
                  >
                    <input
                      class="mt-0.5 size-4 rounded accent-indigo-600"
                      type="checkbox"
                      [checked]="consent()"
                      (change)="consent.set($any($event.target).checked)"
                    />
                    <span class="text-slate-600 dark:text-slate-300">
                      <a
                        class="font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                        href="/legal/terms"
                        target="_blank"
                        >Kullanım koşullarını</a
                      >
                      ve
                      <a
                        class="font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                        href="/legal/privacy"
                        target="_blank"
                        >gizlilik bildirimini</a
                      >
                      okudum, kabul ediyorum.
                    </span>
                  </label>
                }

                <button class="odv-btn-primary mt-2 w-full" type="submit" [disabled]="busy()">
                  @if (busy()) {
                    <span class="material-symbols-rounded animate-spin !text-lg" aria-hidden="true"
                      >progress_activity</span
                    >
                    <span>İşleniyor…</span>
                  } @else {
                    <span>{{ isRegister ? 'Ücretsiz hesap oluştur' : 'Giriş yap' }}</span>
                    <span class="material-symbols-rounded directional-icon !text-lg" aria-hidden="true"
                      >arrow_forward</span
                    >
                  }
                </button>
              </form>
            </div>
          </div>
        </div>

        <!-- Bottom Legal & Version Footer -->
        <footer class="relative z-10 text-center text-[11px] leading-5 text-slate-400">
          <span>Devam ederek kullanım koşullarını ve gizlilik bildirimini kabul etmiş olursunuz.</span>
          <span class="mx-1.5">·</span>
          <span class="font-mono">v{{ version.current.version }}</span>
        </footer>
      </section>
    </main>
  `,
})
export class AuthPage {
  private readonly route = inject(ActivatedRoute);
  private readonly auth = inject(AuthStore);
  private readonly router = inject(Router);
  readonly version = inject(VersionStore);
  readonly product = PRODUCT;
  readonly isRegister = this.route.snapshot.data['mode'] === 'register';
  readonly versionUpdated = this.route.snapshot.queryParamMap.get('updated') === '1';

  readonly dark = signal(this.initialTheme());
  readonly showPassword = signal(false);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly consent = signal(false);
  /** Satış ortağı kodu: odivon.com bağlantısından gelir ya da burada yazılır (isteğe bağlı). */
  readonly partnerCode = signal(pendingPartner()?.code ?? '');

  readonly model = signal({ name: '', company: '', email: '', password: '' });
  readonly authForm = form(this.model, (p) => {
    if (this.isRegister) required(p.name);
    required(p.email);
    email(p.email);
    required(p.password);
    minLength(p.password, this.isRegister ? 10 : 8);
    if (this.isRegister)
      validate(p.password, ({ value }) =>
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/.test(value())
          ? undefined
          : { kind: 'passwordStrength', message: 'Şifre yeterince güçlü değil.' },
      );
  });

  readonly passwordStrength = computed(() => {
    const pw = this.model().password;
    let score = 0;
    if (pw.length >= 10) score++;
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
    if (/\d/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;

    if (score <= 1) return { score: 1, label: 'Zayıf', barClass: 'bg-rose-500', textClass: 'text-rose-600 dark:text-rose-400' };
    if (score === 2) return { score: 2, label: 'Orta', barClass: 'bg-amber-500', textClass: 'text-amber-600 dark:text-amber-400' };
    if (score === 3) return { score: 3, label: 'İyi', barClass: 'bg-sky-500', textClass: 'text-sky-600 dark:text-sky-400' };
    return { score: 4, label: 'Güçlü', barClass: 'bg-emerald-500', textClass: 'text-emerald-600 dark:text-emerald-400' };
  });

  constructor() {
    document.documentElement.classList.toggle('dark', this.dark());
  }

  toggleTheme(): void {
    this.dark.update((v) => !v);
    document.documentElement.classList.toggle('dark', this.dark());
    try {
      localStorage.setItem(THEME_KEY, this.dark() ? 'dark' : 'light');
    } catch {
      /* storage unavailable */
    }
  }

  setPartnerCode(value: string): void {
    this.partnerCode.set(setPartnerCodeFromForm(value));
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    submit(this.authForm, async () => {
      this.busy.set(true);
      this.error.set('');
      try {
        const value = this.model();
        if (this.isRegister && !this.consent()) throw new Error('Koşulları kabul etmelisiniz.');
        if (this.isRegister)
          await this.auth.register(value.name, value.company, value.email, value.password);
        else await this.auth.signIn(value.email, value.password);
        await this.router.navigateByUrl('/overview');
      } catch (error) {
        this.error.set(error instanceof Error ? error.message : 'İşlem tamamlanamadı.');
      } finally {
        this.busy.set(false);
      }
    });
  }

  private initialTheme(): boolean {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved) return saved === 'dark';
    } catch {
      /* ignore */
    }
    return typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches;
  }
}
