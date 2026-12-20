import { TestBed } from '@angular/core/testing';
import axe from 'axe-core';
import { I18nStore } from '../../core/i18n/i18n';
import { LanguageSelector } from './language-selector';

describe('LanguageSelector', () => {
  beforeEach(async () => {
    localStorage.clear();
    document.documentElement.removeAttribute('dir');
    document.documentElement.classList.remove('rtl');
    await TestBed.configureTestingModule({ imports: [LanguageSelector] }).compileComponents();
  });

  it('opens the 8-language menu, switches to Arabic RTL, and closes', async () => {
    const fixture = TestBed.createComponent(LanguageSelector);
    const i18n = TestBed.inject(I18nStore);
    fixture.detectChanges();

    const trigger = fixture.nativeElement.querySelector('button[aria-haspopup="menu"]') as HTMLButtonElement;
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    trigger.click();
    fixture.detectChanges();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    const items = fixture.nativeElement.querySelectorAll('[role="menuitemradio"]') as NodeListOf<HTMLButtonElement>;
    expect(items.length).toBe(8);

    const arButton = [...items].find((el) => el.textContent?.includes('العربية'))!;
    arButton.click();
    fixture.detectChanges();

    expect(i18n.currentLang()).toBe('ar');
    expect(document.documentElement.dir).toBe('rtl');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('has no critical or serious AXE violations when open', async () => {
    const fixture = TestBed.createComponent(LanguageSelector);
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    const result = await axe.run(fixture.nativeElement as HTMLElement, {
      resultTypes: ['violations'],
      rules: { 'color-contrast': { enabled: false } },
    });
    const blocking = result.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
    expect(blocking).toEqual([]);
  });
});
