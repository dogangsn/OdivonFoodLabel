import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import axe from 'axe-core';
import { LandingPage } from './landing-page';

describe('LandingPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LandingPage],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('renders interactive label preview and routes login/signup actions to /login', () => {
    const fixture = TestBed.createComponent(LandingPage);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Fındıklı Tam Tahıllı Granola');

    const loginLinks = [...el.querySelectorAll('a[href="/login"]')];
    expect(loginLinks.length).toBeGreaterThanOrEqual(4);

    fixture.componentInstance.selectedSampleId.set('milk');
    fixture.detectChanges();
    expect(el.textContent).toContain('Barista Organik Badem İçeceği');
  });

  it('has no critical or serious AXE violations', async () => {
    const fixture = TestBed.createComponent(LandingPage);
    fixture.detectChanges();
    const result = await axe.run(fixture.nativeElement as HTMLElement, {
      resultTypes: ['violations'],
      rules: { 'color-contrast': { enabled: false } },
    });
    const blocking = result.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
    expect(blocking).toEqual([]);
  });
});
