import { Component, inject } from '@angular/core';
import { TranslatePipe } from '../../core/i18n/i18n';
import { VersionStore } from '../../core/version/version-store';

@Component({
  selector: 'app-update-banner',
  imports: [TranslatePipe],
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
  template: `
    @if (version.updateRequired()) {
      <div
        role="status"
        aria-live="polite"
        class="fixed inset-x-0 top-0 z-[95] flex flex-wrap items-center justify-center gap-x-4 gap-y-2 bg-gradient-to-r from-indigo-600 via-purple-600 to-rose-500 px-4 py-2.5 text-xs font-bold text-white shadow-lg"
      >
        <span class="inline-flex items-center gap-2">
          <span class="relative flex size-2.5">
            <span class="absolute inline-flex size-full animate-ping rounded-full bg-white opacity-75"></span>
            <span class="relative inline-flex size-2.5 rounded-full bg-white"></span>
          </span>
          <span>
            Yeni güncelleme geldi:
            <strong class="font-mono">v{{ version.current.version }}</strong>
            @if (version.remote()?.version) {
              → <strong class="font-mono">v{{ version.remote()?.version }}</strong>
            }
          </span>
        </span>
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1 text-xs font-extrabold text-indigo-700 shadow-xs transition hover:bg-indigo-50"
          [disabled]="version.updating()"
          (click)="version.applyUpdate()"
        >
          <span class="material-symbols-rounded !text-sm" [class.animate-spin]="version.updating()" aria-hidden="true">refresh</span>
          {{ (version.updating() ? 'update.updating' : 'update.action') | t }}
        </button>
      </div>
    }

    @if (version.modalVisible()) {
      <div
        class="odv-fade-in fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md sm:p-6"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="odv-update-title"
        (click)="onBackdropClick()"
      >
        <section
          class="odv-zoom-in relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xl shadow-indigo-500/20 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/80"
          (click)="$event.stopPropagation()"
        >
          <!-- Hero Header -->
          <div class="relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-950 p-6 text-white sm:p-7">
            <div class="pointer-events-none absolute -end-16 -top-16 size-48 rounded-full bg-fuchsia-500/25 blur-3xl" aria-hidden="true"></div>
            <div class="pointer-events-none absolute -bottom-16 -start-16 size-44 rounded-full bg-emerald-500/20 blur-3xl" aria-hidden="true"></div>

            @if (!version.updateRequired()) {
              <button
                type="button"
                (click)="version.closeModal()"
                [attr.aria-label]="'common.close' | t"
                class="absolute end-4 top-4 grid size-9 place-items-center rounded-full bg-white/10 text-white/80 transition hover:bg-white/20 hover:text-white"
              >
                <span class="material-symbols-rounded !text-lg" aria-hidden="true">close</span>
              </button>
            }

            <div class="relative z-10 flex items-center gap-4">
              <div
                class="relative flex size-14 shrink-0 items-center justify-center rounded-2xl text-white shadow-xl ring-1 ring-white/20"
                [class]="
                  version.updateRequired()
                    ? 'bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 shadow-indigo-500/40'
                    : 'bg-gradient-to-br from-emerald-500 to-teal-500 shadow-emerald-500/30'
                "
              >
                <span class="material-symbols-rounded !text-3xl" aria-hidden="true">
                  {{ version.updateRequired() ? 'rocket_launch' : 'verified' }}
                </span>
                @if (version.updateRequired()) {
                  <span class="absolute -end-1 -top-1 flex size-3.5">
                    <span class="absolute inline-flex size-full animate-ping rounded-full bg-emerald-300 opacity-75"></span>
                    <span class="relative inline-flex size-3.5 rounded-full border-2 border-slate-950 bg-emerald-400"></span>
                  </span>
                }
              </div>

              <div class="min-w-0 pe-6">
                <span
                  class="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[.15em] text-indigo-200"
                >
                  {{ (version.updateRequired() ? 'update.badgeRequired' : 'update.badgeCurrent') | t }}
                </span>
                <h2 id="odv-update-title" class="m-0 mt-2 text-xl font-black tracking-tight text-white">
                  {{ (version.updateRequired() ? 'update.title' : 'update.infoTitle') | t }}
                </h2>
              </div>
            </div>

            <!-- Version Diff Pill -->
            <div class="relative z-10 mt-5 flex flex-wrap items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.06] px-3.5 py-2.5 text-xs backdrop-blur-sm">
              <span class="text-slate-300">{{ 'update.current' | t }}</span>
              <span class="rounded-lg bg-white/10 px-2 py-0.5 font-mono font-bold text-white"
                >v{{ version.current.version }}</span
              >
              @if (version.remote()?.version && version.updateRequired()) {
                <span class="material-symbols-rounded directional-icon !text-base text-emerald-400" aria-hidden="true"
                  >arrow_forward</span
                >
                <span class="rounded-lg border border-emerald-400/30 bg-emerald-500/20 px-2 py-0.5 font-mono font-extrabold text-emerald-300"
                  >v{{ version.remote()?.version }}</span
                >
              } @else if (version.current.commit) {
                <span class="ms-auto font-mono text-[11px] text-slate-400">#{{ version.current.commit }}</span>
              }
            </div>
          </div>

          <!-- Body -->
          <div class="space-y-4 p-6">
            @if (version.remote()?.releaseNotes?.length) {
              <div class="rounded-2xl border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
                <span class="mb-2 block text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {{ 'update.notesTitle' | t }}
                </span>
                <ul class="m-0 space-y-1.5 ps-4 text-xs font-medium text-slate-700 dark:text-slate-200">
                  @for (note of version.remote()?.releaseNotes; track note) {
                    <li>{{ note }}</li>
                  }
                </ul>
              </div>
            }

            @if (version.updateRequired()) {
              <ul class="m-0 list-none space-y-2.5 p-0 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <li class="flex items-center gap-2.5">
                  <span class="grid size-7 shrink-0 place-items-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                    <span class="material-symbols-rounded !text-base" aria-hidden="true">cleaning_services</span>
                  </span>
                  <span>Önbellek ve eski oturum çerezleri temizlenir</span>
                </li>
                <li class="flex items-center gap-2.5">
                  <span class="grid size-7 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
                    <span class="material-symbols-rounded !text-base" aria-hidden="true">auto_awesome</span>
                  </span>
                  <span>Yeni tasarım ve güncel modüller sıfır hatayla yüklenir</span>
                </li>
                <li class="flex items-center gap-2.5">
                  <span class="grid size-7 shrink-0 place-items-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300">
                    <span class="material-symbols-rounded !text-base" aria-hidden="true">login</span>
                  </span>
                  <span>Güvenliğiniz için giriş ekranına yönlendirilirsiniz</span>
                </li>
              </ul>
            } @else {
              <p class="m-0 text-xs leading-5 text-slate-500 dark:text-slate-400">
                {{ 'update.body' | t }}
                @if (version.current.buildId) {
                  <span class="mt-1 block font-mono text-[11px] text-slate-400">{{ version.current.buildId }}</span>
                }
              </p>
            }
          </div>

          <!-- Footer Actions -->
          <footer class="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50/70 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/70">
            @if (!version.updateRequired()) {
              <button
                type="button"
                class="odv-btn-soft"
                [disabled]="version.checking()"
                (click)="version.check()"
              >
                <span
                  class="material-symbols-rounded !text-base"
                  [class.animate-spin]="version.checking()"
                  aria-hidden="true"
                  >sync</span
                >
                <span>{{ version.checking() ? 'Kontrol ediliyor…' : 'Güncellemeyi Kontrol Et' }}</span>
              </button>
              <button type="button" class="odv-btn-ghost" (click)="version.closeModal()">
                {{ 'common.close' | t }}
              </button>
            }
            @if (version.updateRequired()) {
              <button
                type="button"
                class="odv-btn-primary w-full"
                [disabled]="version.updating()"
                (click)="version.applyUpdate()"
              >
                <span
                  class="material-symbols-rounded !text-lg"
                  [class.animate-spin]="version.updating()"
                  aria-hidden="true"
                  >refresh</span
                >
                <span>{{ (version.updating() ? 'update.updating' : 'update.action') | t }}</span>
              </button>
            }
          </footer>
        </section>
      </div>
    }
  `,
})
export class UpdateBanner {
  readonly version = inject(VersionStore);

  onEscape(): void {
    this.version.closeModal();
  }

  onBackdropClick(): void {
    this.version.closeModal();
  }
}
