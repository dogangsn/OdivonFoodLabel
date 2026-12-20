import { Component, ElementRef, inject, signal } from '@angular/core';
import { I18nStore, SupportedLang, TranslatePipe } from '../../core/i18n/i18n';

@Component({
  selector: 'app-language-selector',
  imports: [TranslatePipe],
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'close()',
  },
  template: `
    <div class="relative inline-block">
      <button
        type="button"
        class="inline-flex min-h-9 items-center gap-2 rounded-xl border border-slate-200/90 bg-white/90 px-3 py-1.5 text-xs font-bold text-slate-700 shadow-xs backdrop-blur-xs transition hover:border-indigo-300 hover:bg-slate-50 focus-visible:outline-3 focus-visible:outline-violet-500/40 dark:border-slate-700/80 dark:bg-slate-900/90 dark:text-slate-200 dark:hover:border-indigo-500/50 dark:hover:bg-slate-800"
        [attr.aria-label]="'common.language' | t"
        aria-haspopup="menu"
        [attr.aria-expanded]="open()"
        (click)="toggle()"
      >
        <span class="text-base leading-none" aria-hidden="true">{{ i18n.active().flag }}</span>
        <span class="hidden sm:inline">{{ i18n.active().nativeName }}</span>
        <span
          class="material-symbols-rounded !text-base text-slate-400 transition-transform duration-150"
          [class.rotate-180]="open()"
          aria-hidden="true"
          >expand_more</span
        >
      </button>

      @if (open()) {
        <div
          role="menu"
          [attr.aria-label]="'common.language' | t"
          class="odv-zoom-in absolute end-0 z-50 mt-2 w-48 overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 py-1.5 shadow-xl shadow-slate-900/15 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/95 dark:shadow-black/50"
        >
          @for (option of i18n.options; track option.code) {
            <button
              type="button"
              role="menuitemradio"
              [attr.aria-checked]="option.code === i18n.currentLang()"
              (click)="select(option.code)"
              class="flex w-full items-center justify-between px-3.5 py-2 text-start text-xs font-semibold transition hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-950/50 dark:hover:text-indigo-300"
              [class.bg-indigo-50/70]="option.code === i18n.currentLang()"
              [class.dark:bg-indigo-950/40]="option.code === i18n.currentLang()"
              [class.text-indigo-600]="option.code === i18n.currentLang()"
              [class.dark:text-indigo-300]="option.code === i18n.currentLang()"
              [class.text-slate-700]="option.code !== i18n.currentLang()"
              [class.dark:text-slate-200]="option.code !== i18n.currentLang()"
            >
              <span class="flex items-center gap-2.5">
                <span class="text-base leading-none" aria-hidden="true">{{ option.flag }}</span>
                <span>{{ option.nativeName }}</span>
              </span>
              @if (option.code === i18n.currentLang()) {
                <span class="material-symbols-rounded !text-base text-indigo-600 dark:text-indigo-400" aria-hidden="true"
                  >check</span
                >
              }
            </button>
          }
        </div>
      }
    </div>
  `,
})
export class LanguageSelector {
  readonly i18n = inject(I18nStore);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly open = signal(false);

  toggle(): void {
    this.open.update((v) => !v);
  }

  close(): void {
    this.open.set(false);
  }

  select(lang: SupportedLang): void {
    this.i18n.setLanguage(lang);
    this.open.set(false);
  }

  onDocumentClick(event: Event): void {
    const target = event.target as Node | null;
    if (this.open() && target && !this.host.nativeElement.contains(target)) {
      this.open.set(false);
    }
  }
}
