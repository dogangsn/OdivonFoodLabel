import { TestBed } from '@angular/core/testing';
import axe from 'axe-core';
import { VersionStore } from '../../core/version/version-store';
import { UpdateBanner } from './update-banner';

describe('UpdateBanner', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [UpdateBanner] }).compileComponents();
  });

  it('opens on demand, closes when update is not required, and stays locked when required', () => {
    const fixture = TestBed.createComponent(UpdateBanner);
    const store = TestBed.inject(VersionStore);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alertdialog"]')).toBeNull();

    store.openModal();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alertdialog"]')).not.toBeNull();

    store.closeModal();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alertdialog"]')).toBeNull();

    store.remote.set({ version: '2.0.0', buildId: 'next-build', releaseNotes: ['Yeni tasarım'] });
    store.requireUpdate();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('v2.0.0');
    expect(fixture.nativeElement.textContent).toContain('Yeni tasarım');

    store.closeModal();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alertdialog"]')).not.toBeNull();
  });

  it('has no critical or serious AXE violations when visible', async () => {
    const fixture = TestBed.createComponent(UpdateBanner);
    const store = TestBed.inject(VersionStore);
    store.requireUpdate();
    fixture.detectChanges();
    const result = await axe.run(fixture.nativeElement as HTMLElement, {
      resultTypes: ['violations'],
      rules: { 'color-contrast': { enabled: false } },
    });
    const blocking = result.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
    expect(blocking).toEqual([]);
  });
});
