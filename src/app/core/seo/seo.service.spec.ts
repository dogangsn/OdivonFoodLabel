import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { SeoService } from './seo.service';

describe('SeoService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  afterEach(() => {
    delete window.gtag;
  });

  it('sets indexable metadata and fires GA4 page_view on public routes', () => {
    const gtag = vi.fn();
    window.gtag = gtag;

    const seo = TestBed.inject(SeoService);
    const title = TestBed.inject(Title);
    const meta = TestBed.inject(Meta);

    seo.applyForUrl('/');
    expect(title.getTitle()).toContain('Odivon FoodLabel');
    expect(meta.getTag('name="robots"')?.content).toContain('index, follow');
    expect(gtag).toHaveBeenCalledWith(
      'event',
      'page_view',
      expect.objectContaining({ page_path: '/' }),
    );
  });

  it('marks authenticated workspace routes as noindex', () => {
    const seo = TestBed.inject(SeoService);
    const meta = TestBed.inject(Meta);

    seo.applyForUrl('/overview');
    expect(meta.getTag('name="robots"')?.content).toContain('noindex');
  });
});
