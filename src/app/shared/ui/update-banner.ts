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
          class="odv-zoom-in relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-2xl shadow-indigo-500/15 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/70"
          (click)="$event.stopPropagation()"
        >
          <!-- Glowing top gradient bar -->
          <div class="h-2 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400"></div>

          <div class="relative p-6 pb-4 sm:p-7 sm:pb-4">
            @if (!version.updateRequired()) {
              <button
                type="button"
                (click)="version.closeModal()"
                [attr.aria-label]="'common.close' | t"
                class="odv-icon-btn absolute end-5 top-5 !rounded-full"
              >
                <span class="material-symbols-rounded !text-lg" aria-hidden="true">close</span>
              </button>
            }

            <div class="flex items-start gap-4">
              <div
                class="relative flex size-14 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg"
                [class]="
                  version.updateRequired()
                    ? 'bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 shadow-indigo-500/30'
                    : 'bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/25'
                "
              >
                <span class="material-symbols-rounded !text-3xl" aria-hidden="true">
                  {{ version.updateRequired() ? 'rocket_launch' : 'verified' }}
                </span>
                @if (version.updateRequired()) {
                  <span class="absolute -end-1 -top-1 flex size-3.5">
                    <span
                      class="absolute inline-flex size-full animate-ping rounded-full bg-rose-400 opacity-75"
                    ></span>
                    <span
                      class="relative inline-flex size-3.5 rounded-full border-2 border-white bg-rose-500 dark:border-slate-900"
                    ></span>
                  </span>
                }
              </div>

              <div class="min-w-0 pe-8">
                <span
                  class="block text-[11px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400"
                >
                  {{ (version.updateRequired() ? 'update.badgeRequired' : 'update.badgeCurrent') | t }}
                </span>
                <h2
                  id="odv-update-title"
                  class="m-0 mt-0.5 text-xl font-black tracking-tight text-slate-900 dark:text-white"
                >
                  {{ (version.updateRequired() ? 'update.title' : 'update.infoTitle') | t }}
                </h2>
                <p class="mb-0 mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                  {{ 'update.current' | t }}:
                  <strong class="font-mono text-slate-800 dark:text-slate-200"
                    >v{{ version.current.version }}</strong
                  >
                  @if (version.remote()?.version && version.updateRequired()) {
                    <span class="mx-1">→</span>
                    {{ 'update.next' | t }}:
                    <strong class="font-mono text-emerald-600 dark:text-emerald-400"
                      >v{{ version.remote()?.version }}</strong
                    >
                  }
                </p>
              </div>
            </div>
          </div>

          @if (version.remote()?.releaseNotes?.length) {
            <div class="px-6 py-3 sm:px-7">
              <div
                class="rounded-2xl border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-700/80 dark:bg-slate-800/60"
              >
                <span class="mb-2 block text-xs font-bold text-slate-700 dark:text-slate-200">
                  {{ 'update.notesTitle' | t }}
                </span>
                <ul class="m-0 space-y-1.5 ps-4 text-xs text-slate-600 dark:text-slate-300">
                  @for (note of version.remote()?.releaseNotes; track note) {
                    <li>{{ note }}</li>
                  }
                </ul>
              </div>
            </div>
          } @else {
            <div class="px-6 py-2 sm:px-7">
              <p class="m-0 text-xs leading-5 text-slate-500 dark:text-slate-400">
                {{ 'update.body' | t }}
                @if (version.current.buildId) {
                  <span class="ms-1 font-mono text-[11px] text-slate-400"
                    >({{ version.current.buildId }})</span
                  >
                }
              </p>
            </div>
          }

          @if (version.updateRequired()) {
            <div class="px-6 pt-2 sm:px-7">
              <div
                class="flex items-start gap-2.5 rounded-xl border border-amber-200/80 bg-amber-50/80 px-3.5 py-2.5 text-xs font-medium text-amber-800 dark:border-amber-900/70 dark:bg-amber-950/40 dark:text-amber-200"
              >
                <span class="material-symbols-rounded !text-base shrink-0 mt-0.5" aria-hidden="true">cookie</span>
                <span>{{ 'update.sessionResetHint' | t }}</span>
              </div>
            </div>
          }

          <footer
            class="mt-2 flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/60 sm:px-7"
          >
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
                class="odv-btn-primary w-full sm:w-auto"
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
