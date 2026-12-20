import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { capturePartnerFromUrl } from './core/partner/partner-code';
import { SeoService } from './core/seo/seo.service';
import { VersionStore } from './core/version/version-store';
import { UpdateBanner } from './shared/ui/update-banner';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, UpdateBanner],
  template: `
    <router-outlet />
    @defer (when version.modalVisible() || version.updateRequired()) {
      <app-update-banner />
    }
  `,
})
export class App {
  readonly version = inject(VersionStore);
  private readonly seo = inject(SeoService);
  constructor() {
    this.seo.start();
    this.version.start();
    // Satış ortağı bağlantısı (odivon.com → ?partner=KOD): işletme sahibinin ilk girişine kadar saklanır.
    if (typeof window !== 'undefined') capturePartnerFromUrl(window.location.search);
  }
}
