import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

const SITE_URL = 'https://foodlabel.odivon.com';

interface RouteSeo {
  readonly title: string;
  readonly description: string;
  readonly indexable: boolean;
}

const ROUTE_SEO: Record<string, RouteSeo> = {
  '/': {
    title: 'Odivon FoodLabel | Gıda Etiketi, Alerjen ve Mevzuat Uyum Platformu',
    description:
      'TGK ve EU 1169/2011 uyumlu gıda etiketi yönetimi: ürün reçetesi, 14 zorunlu alerjen taraması, 100 g besin bildirimi ve pazar bazlı etiket onayları.',
    indexable: true,
  },
  '/login': {
    title: 'Giriş Yap | Odivon FoodLabel',
    description: 'Odivon FoodLabel gıda etiketi ve mevzuat uyum çalışma alanınıza güvenli giriş yapın.',
    indexable: true,
  },
  '/register': {
    title: 'Ücretsiz Hesap Oluştur | Odivon FoodLabel',
    description: '14 gün ücretsiz deneme ile Odivon FoodLabel çalışma alanınızı dakikalar içinde başlatın.',
    indexable: true,
  },
  '/forgot-password': {
    title: 'Şifre Sıfırlama | Odivon FoodLabel',
    description: 'Odivon FoodLabel hesabınız için güvenli şifre sıfırlama bağlantısı isteyin.',
    indexable: false,
  },
  '/sifre-belirle': {
    title: 'Şifre Belirle | Odivon FoodLabel',
    description: 'Odivon FoodLabel hesabınız için şifrenizi belirleyin.',
    indexable: false,
  },
  '/legal/terms': {
    title: 'Kullanım Koşulları | Odivon FoodLabel',
    description: 'Odivon FoodLabel SaaS platformu kullanım koşulları.',
    indexable: true,
  },
  '/legal/privacy': {
    title: 'Gizlilik Politikası ve KVKK | Odivon FoodLabel',
    description: 'Odivon FoodLabel gizlilik bildirimi ve KVKK aydınlatma metni.',
    indexable: true,
  },
};

const PRIVATE_FALLBACK: RouteSeo = {
  title: 'Çalışma Alanı | Odivon FoodLabel',
  description: 'Odivon FoodLabel gıda etiketi operasyon merkezi.',
  indexable: false,
};

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly router = inject(Router);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);
  private started = false;

  start(): void {
    if (this.started) return;
    this.started = true;
    this.applyForUrl(this.router.url || '/');
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => this.applyForUrl(event.urlAfterRedirects));
  }

  applyForUrl(rawUrl: string): void {
    const path = rawUrl.split(/[?#]/)[0] || '/';
    const seo = ROUTE_SEO[path] ?? PRIVATE_FALLBACK;
    const canonicalUrl = `${SITE_URL}${path === '/' ? '/' : path}`;

    this.title.setTitle(seo.title);
    this.meta.updateTag({ name: 'description', content: seo.description });
    this.meta.updateTag({
      name: 'robots',
      content: seo.indexable ? 'index, follow, max-image-preview:large' : 'noindex, nofollow, noarchive',
    });
    this.meta.updateTag({ property: 'og:title', content: seo.title });
    this.meta.updateTag({ property: 'og:description', content: seo.description });
    this.meta.updateTag({ property: 'og:url', content: canonicalUrl });
    this.meta.updateTag({ name: 'twitter:title', content: seo.title });
    this.meta.updateTag({ name: 'twitter:description', content: seo.description });
    this.updateCanonical(canonicalUrl);

    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', 'page_view', {
        page_path: path,
        page_title: seo.title,
        page_location: canonicalUrl,
      });
    }
  }

  private updateCanonical(href: string): void {
    let link = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', href);
  }
}
