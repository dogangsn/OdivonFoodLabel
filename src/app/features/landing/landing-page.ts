import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthStore } from '../../core/auth/auth-store';
import { VersionStore } from '../../core/version/version-store';
import { PRODUCT } from '../../domain/product-manifest';
import { LanguageSelector } from '../../shared/ui/language-selector';

const THEME_KEY = 'odivon:theme';

interface SampleLabel {
  readonly id: string;
  readonly name: string;
  readonly brand: string;
  readonly sku: string;
  readonly netQuantity: string;
  readonly market: string;
  readonly locale: string;
  readonly score: number;
  readonly ingredients: readonly { text: string; allergen: boolean }[];
  readonly allergens: string;
  readonly energy: string;
  readonly fat: string;
  readonly carbs: string;
  readonly protein: string;
  readonly salt: string;
  readonly claims: readonly string[];
}

const SAMPLE_LABELS: readonly SampleLabel[] = [
  {
    id: 'granola',
    name: 'Fındıklı Tam Tahıllı Granola',
    brand: 'ANADOLU NATUREL',
    sku: 'FL-GRN-500',
    netQuantity: '500 g',
    market: 'TR · EU',
    locale: 'tr-TR',
    score: 98,
    ingredients: [
      { text: 'Tam ', allergen: false },
      { text: 'YULAF EZMESİ', allergen: true },
      { text: ' (%54), kavrulmuş ', allergen: false },
      { text: 'FINDIK', allergen: true },
      { text: ' (%18), hurma özü, hindistan cevizi yağı, ', allergen: false },
      { text: 'SUSAM', allergen: true },
      { text: ', deniz tuzu.', allergen: false },
    ],
    allergens: 'Gluten (yulaf), Sert kabuklu meyveler (fındık), Susam',
    energy: '1892 kJ / 452 kcal',
    fat: '17,4 g',
    carbs: '58,2 g',
    protein: '12,6 g',
    salt: '0,28 g',
    claims: ['Yüksek Lif', 'İlave Şeker İçermez', 'Vegan'],
  },
  {
    id: 'milk',
    name: 'Barista Organik Badem İçeceği',
    brand: 'VERDE BOTANİK',
    sku: 'FL-ALM-1000',
    netQuantity: '1000 ml',
    market: 'EU · UK',
    locale: 'en-GB',
    score: 100,
    ingredients: [
      { text: 'Kaynak suyu, organik kavrulmuş ', allergen: false },
      { text: 'BADEM', allergen: true },
      { text: ' (%5), bezelye proteini, ayçiçek lesitini, kalsiyum karbonat, deniz tuzu.', allergen: false },
    ],
    allergens: 'Sert kabuklu meyveler (badem)',
    energy: '142 kJ / 34 kcal',
    fat: '2,1 g',
    carbs: '1,8 g',
    protein: '1,9 g',
    salt: '0,12 g',
    claims: ['Laktozsuz', 'Kalsiyum Kaynağı', 'Organik'],
  },
  {
    id: 'bar',
    name: 'Kakao & Yer Fıstıklı Protein Bar',
    brand: 'PROFIT LABS',
    sku: 'FL-BAR-045',
    netQuantity: '45 g',
    market: 'TR · DE',
    locale: 'tr-TR',
    score: 96,
    ingredients: [
      { text: 'Hurma ezmesi, ', allergen: false },
      { text: 'YER FISTIĞI', allergen: true },
      { text: ' (%26), ', allergen: false },
      { text: 'PEYNİRALTI SUYU PROTEİNİ (SÜT)', allergen: true },
      { text: ' (%22), kakao kitlesi, ', allergen: false },
      { text: 'SOYA LESİTİNİ', allergen: true },
      { text: '.', allergen: false },
    ],
    allergens: 'Yer fıstığı, Süt, Soya',
    energy: '1640 kJ / 392 kcal',
    fat: '14,8 g',
    carbs: '38,0 g',
    protein: '24,5 g',
    salt: '0,35 g',
    claims: ['Yüksek Protein', 'Koruyucusuz'],
  },
];

const FEATURES = [
  {
    icon: 'warning',
    tone: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300',
    title: 'Otomatik 14 Alerjen Taraması',
    desc: 'TGK ve EU 1169/2011 kapsamındaki 14 alerjen bileşen metninde anında tespit edilir, kalın vurgulanır ve eksik beyanlar uyarılır.',
  },
  {
    icon: 'monitoring',
    tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300',
    title: '100 g / ml Besin Bildirimi',
    desc: 'Enerji (kJ/kcal otomatik dönüşüm), yağ, karbonhidrat, protein ve tuz değerleri baskıya hazır tablo formatında üretilir.',
  },
  {
    icon: 'verified_user',
    tone: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300',
    title: 'Çoklu Pazar Etiket Onayları',
    desc: 'Türkiye, AB ve Birleşik Krallık pazarları için ayrı sorumlular, inceleme tarihleri ve kanıt belgeleriyle onay akışı yürütün.',
  },
  {
    icon: 'menu_book',
    tone: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300',
    title: 'Reçete ve Ürün Sürümleme',
    desc: 'Her formül veya etiket değişikliği yeni sürüm numarasıyla (v1, v2…) saklanır; geçmiş kararlara saniyeler içinde dönülür.',
  },
  {
    icon: 'history',
    tone: 'bg-purple-50 text-purple-600 dark:bg-purple-500/15 dark:text-purple-300',
    title: 'Değişmez Denetim İzi',
    desc: 'Kimin, ne zaman, hangi alanda değişiklik yaptığı tenant sınırında değiştirilemez kayıt olarak tutulur; tek tıkla JSON/CSV dışa aktarılır.',
  },
  {
    icon: 'translate',
    tone: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300',
    title: '8 Dil & Arapça RTL Desteği',
    desc: 'Türkçe, İngilizce, Almanca, Fransızca, İspanyolca, İtalyanca, Felemenkçe ve Arapça (RTL) ile uluslararası ekipleriniz tek platformda çalışır.',
  },
] as const;

const STEPS = [
  {
    step: '01',
    title: 'Ürün ve reçeteyi girin',
    desc: 'SKU, üretim tesisi, net miktar, bileşen listesi ve 100 g besin değerlerini akıllı forma kaydedin.',
  },
  {
    step: '02',
    title: 'Canlı etiketi ve alerjenleri doğrulayın',
    desc: 'Sistem eksik alerjen beyanlarını tek tıkla yakalar, zorunlu alan tamamlama oranını canlı hesaplar.',
  },
  {
    step: '03',
    title: 'Onaylayın ve denetim paketini alın',
    desc: 'Mevzuat sorumlusu onayıyla etiketi yazdırın, JSON uyum paketi veya CSV raporunu denetime hazır indirin.',
  },
] as const;

@Component({
  selector: 'app-landing-page',
  imports: [RouterLink, LanguageSelector],
  template: `
    <div class="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#060916] dark:text-white">
      <!-- Sticky Glassmorphic Navbar -->
      <header
        class="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl dark:border-slate-800/80 dark:bg-[#060916]/85"
      >
        <div class="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <a routerLink="/" class="flex items-center gap-3">
            <span
              class="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-white shadow-md shadow-indigo-500/25"
            >
              <span class="material-symbols-rounded !text-[22px]" aria-hidden="true">nutrition</span>
            </span>
            <span class="leading-tight">
              <strong class="block text-base font-black tracking-tight">Odivon</strong>
              <span class="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">{{
                product.name
              }}</span>
            </span>
          </a>

          <nav aria-label="Sayfa bölümleri" class="hidden items-center gap-6 text-xs font-bold text-slate-600 dark:text-slate-300 md:flex">
            <a href="#ozellikler" class="transition hover:text-indigo-600 dark:hover:text-indigo-400">Özellikler</a>
            <a href="#canli-onizleme" class="transition hover:text-indigo-600 dark:hover:text-indigo-400">Canlı Etiket</a>
            <a href="#nasil-calisir" class="transition hover:text-indigo-600 dark:hover:text-indigo-400">Nasıl Çalışır?</a>
          </nav>

          <div class="flex items-center gap-2">
            <app-language-selector />
            <button
              type="button"
              class="odv-icon-btn !size-9 border border-slate-200/80 bg-white/90 dark:border-slate-700/80 dark:bg-slate-900/90"
              (click)="toggleTheme()"
              [attr.aria-label]="dark() ? 'Açık temaya geç' : 'Koyu temaya geç'"
              [attr.aria-pressed]="dark()"
            >
              <span class="material-symbols-rounded !text-[19px]" aria-hidden="true">{{
                dark() ? 'light_mode' : 'dark_mode'
              }}</span>
            </button>

            @if (auth.isAuthenticated()) {
              <a routerLink="/overview" class="odv-btn-primary !min-h-9 !px-4 !text-xs">
                <span>Panele Git</span>
                <span class="material-symbols-rounded directional-icon !text-base" aria-hidden="true">arrow_forward</span>
              </a>
            } @else {
              <a
                routerLink="/login"
                class="odv-btn-ghost hidden !min-h-9 !px-3.5 !text-xs sm:inline-flex"
              >
                Giriş Yap
              </a>
              <a routerLink="/login" class="odv-btn-primary !min-h-9 !px-4 !text-xs">
                <span>Üye Ol</span>
                <span class="material-symbols-rounded directional-icon !text-base" aria-hidden="true">arrow_forward</span>
              </a>
            }
          </div>
        </div>
      </header>

      <main>
        <!-- Hero Section -->
        <section
          id="canli-onizleme"
          class="relative overflow-hidden bg-[#060916] text-white"
        >
          <div
            class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.06)_1px,transparent_0)] [background-size:26px_26px]"
            aria-hidden="true"
          ></div>
          <div
            class="pointer-events-none absolute -start-32 -top-32 size-[28rem] rounded-full bg-indigo-600/30 blur-3xl"
            aria-hidden="true"
          ></div>
          <div
            class="pointer-events-none absolute -bottom-24 end-0 size-[26rem] rounded-full bg-fuchsia-600/20 blur-3xl"
            aria-hidden="true"
          ></div>

          <div class="relative z-10 mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1.08fr_.92fr] lg:px-8">
            <div>
              <div class="inline-flex flex-wrap items-center gap-2 rounded-full border border-indigo-400/25 bg-indigo-500/15 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[.15em] text-indigo-200">
                <span class="size-2 animate-pulse rounded-full bg-emerald-400"></span>
                TGK &amp; EU 1169/2011 · Denetime Hazır SaaS
              </div>

              <h1 class="m-0 mt-6 text-4xl font-black leading-[1.08] tracking-tight text-white sm:text-5xl xl:text-6xl">
                Gıda etiketlerinizi
                <span class="bg-gradient-to-r from-indigo-300 via-purple-300 to-emerald-300 bg-clip-text text-transparent">
                  hatasız, izlenebilir ve pazara hazır
                </span>
                yönetin.
              </h1>

              <p class="mt-6 max-w-xl text-base leading-7 text-slate-300">
                Ürün reçeteleri, 14 zorunlu alerjen taraması, 100 g besin değeri tabloları ve pazar bazlı etiket onaylarını tek bulut çalışma alanında birleştirin.
              </p>

              <div class="mt-8 flex flex-wrap items-center gap-3">
                <a routerLink="/login" class="odv-btn-primary !min-h-12 !px-6 !text-sm">
                  <span>Ücretsiz Üye Ol</span>
                  <span class="material-symbols-rounded directional-icon !text-lg" aria-hidden="true">arrow_forward</span>
                </a>
                <a
                  routerLink="/login"
                  class="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-6 text-sm font-bold text-white backdrop-blur-md transition hover:border-white/30 hover:bg-white/10"
                >
                  <span class="material-symbols-rounded !text-lg" aria-hidden="true">login</span>
                  <span>Giriş Yap</span>
                </a>
              </div>

              <div class="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-400">
                <span class="inline-flex items-center gap-1.5">
                  <span class="material-symbols-rounded !text-base text-emerald-400" aria-hidden="true">check_circle</span>
                  14 gün ücretsiz deneme
                </span>
                <span class="inline-flex items-center gap-1.5">
                  <span class="material-symbols-rounded !text-base text-emerald-400" aria-hidden="true">check_circle</span>
                  Kredi kartı gerekmez
                </span>
                <span class="inline-flex items-center gap-1.5">
                  <span class="material-symbols-rounded !text-base text-emerald-400" aria-hidden="true">check_circle</span>
                  KVKK uyumlu bulut
                </span>
              </div>
            </div>

            <!-- Interactive Live Food Label Showcase Card -->
            <div class="rounded-3xl border border-white/10 bg-white/[0.05] p-5 shadow-2xl shadow-black/50 backdrop-blur-xl sm:p-6">
              <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
                <span class="text-[11px] font-extrabold uppercase tracking-wider text-indigo-200">
                  İnteraktif Etiket Önizleme
                </span>
                <div class="inline-flex gap-1 rounded-xl bg-white/10 p-1" role="group" aria-label="Örnek ürün seçimi">
                  @for (sample of samples; track sample.id) {
                    <button
                      type="button"
                      class="rounded-lg px-2.5 py-1 text-[11px] font-bold transition"
                      [class.bg-white]="selectedSampleId() === sample.id"
                      [class.text-slate-900]="selectedSampleId() === sample.id"
                      [class.text-slate-300]="selectedSampleId() !== sample.id"
                      [class.hover:text-white]="selectedSampleId() !== sample.id"
                      (click)="selectedSampleId.set(sample.id)"
                    >
                      {{ sample.id === 'granola' ? 'Granola' : sample.id === 'milk' ? 'Badem Sütü' : 'Protein Bar' }}
                    </button>
                  }
                </div>
              </div>

              <!-- Print-like Label Preview -->
              <article class="rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-xl">
                <header class="border-b-2 border-slate-900 pb-3">
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-[10px] font-extrabold uppercase tracking-[.18em] text-slate-500">
                      {{ activeSample().brand }}
                    </span>
                    <span class="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700 ring-1 ring-emerald-200">
                      %{{ activeSample().score }} Uyumlu
                    </span>
                  </div>
                  <h2 class="m-0 mt-1 text-lg font-black leading-tight text-slate-950">
                    {{ activeSample().name }}
                  </h2>
                  <div class="mt-1 flex items-center justify-between text-xs text-slate-600">
                    <span class="font-mono">{{ activeSample().sku }} · {{ activeSample().market }}</span>
                    <strong class="text-sm text-slate-950">{{ activeSample().netQuantity }}</strong>
                  </div>
                </header>

                <p class="mb-0 mt-3 text-[11px] leading-[1.55] text-slate-800">
                  <strong>İçindekiler: </strong>
                  @for (seg of activeSample().ingredients; track $index) {
                    @if (seg.allergen) {
                      <strong class="font-black underline decoration-amber-500/80 decoration-2">{{ seg.text }}</strong>
                    } @else {
                      <span>{{ seg.text }}</span>
                    }
                  }
                </p>

                <div class="mt-2.5 rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-900">
                  <strong>Alerjen uyarısı:</strong> {{ activeSample().allergens }} içerir.
                </div>

                <table class="mt-3 w-full border-collapse text-[11px]">
                  <caption class="border-y-2 border-slate-900 py-1 text-start text-xs font-black">
                    Besin değerleri <span class="font-semibold">(100 g / ml)</span>
                  </caption>
                  <tbody>
                    <tr class="border-b border-slate-200">
                      <th scope="row" class="py-1 text-start font-semibold">Enerji</th>
                      <td class="py-1 text-end font-bold">{{ activeSample().energy }}</td>
                    </tr>
                    <tr class="border-b border-slate-200">
                      <th scope="row" class="py-1 text-start font-semibold">Yağ / Karbonhidrat / Protein</th>
                      <td class="py-1 text-end font-bold">
                        {{ activeSample().fat }} · {{ activeSample().carbs }} · {{ activeSample().protein }}
                      </td>
                    </tr>
                    <tr>
                      <th scope="row" class="py-1 text-start font-semibold">Tuz</th>
                      <td class="py-1 text-end font-bold">{{ activeSample().salt }}</td>
                    </tr>
                  </tbody>
                </table>

                <div class="mt-3 flex flex-wrap gap-1.5">
                  @for (claim of activeSample().claims; track claim) {
                    <span class="rounded-full border border-slate-900 px-2 py-0.5 text-[10px] font-bold">
                      {{ claim }}
                    </span>
                  }
                </div>
              </article>
            </div>
          </div>
        </section>

        <!-- Trust KPI Strip -->
        <section class="border-b border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900/60">
          <div class="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 md:grid-cols-4 lg:px-8">
            <div>
              <strong class="block text-3xl font-black tracking-tight text-indigo-600 dark:text-indigo-400">14</strong>
              <span class="mt-1 block text-xs font-semibold text-slate-500 dark:text-slate-400">Zorunlu Alerjen Grubu</span>
            </div>
            <div>
              <strong class="block text-3xl font-black tracking-tight text-emerald-600 dark:text-emerald-400">8 Dil</strong>
              <span class="mt-1 block text-xs font-semibold text-slate-500 dark:text-slate-400">Arapça RTL Dahil Arayüz</span>
            </div>
            <div>
              <strong class="block text-3xl font-black tracking-tight text-purple-600 dark:text-purple-400">%100</strong>
              <span class="mt-1 block text-xs font-semibold text-slate-500 dark:text-slate-400">Değişmez Denetim İzi</span>
            </div>
            <div>
              <strong class="block text-3xl font-black tracking-tight text-sky-600 dark:text-sky-400">14 Gün</strong>
              <span class="mt-1 block text-xs font-semibold text-slate-500 dark:text-slate-400">Tam Özellikli Deneme</span>
            </div>
          </div>
        </section>

        <!-- Features Grid -->
        <section id="ozellikler" class="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div class="mx-auto max-w-2xl text-center">
            <span class="odv-kicker text-indigo-600 dark:text-indigo-400">Platform Özellikleri</span>
            <h2 class="m-0 mt-3 text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Gıda üreticileri ve kalite ekipleri için eksiksiz uyum altyapısı
            </h2>
            <p class="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400 sm:text-base">
              Excel tabloları ve dağınık PDF dosyaları yerine her ürünün tüm etiket yaşam döngüsünü tek merkezden yönetin.
            </p>
          </div>

          <div class="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            @for (feature of features; track feature.title) {
              <article class="odv-card odv-card-hover p-6">
                <span class="grid size-12 place-items-center rounded-2xl" [class]="feature.tone">
                  <span class="material-symbols-rounded !text-2xl" aria-hidden="true">{{ feature.icon }}</span>
                </span>
                <h3 class="mb-2 mt-5 text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                  {{ feature.title }}
                </h3>
                <p class="m-0 text-sm leading-6 text-slate-500 dark:text-slate-400">
                  {{ feature.desc }}
                </p>
              </article>
            }
          </div>
        </section>

        <!-- How it works -->
        <section id="nasil-calisir" class="border-y border-slate-200/80 bg-white py-16 dark:border-slate-800 dark:bg-slate-900/40 sm:py-24">
          <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div class="mx-auto max-w-2xl text-center">
              <span class="odv-kicker text-indigo-600 dark:text-indigo-400">3 Adımda Yayına Hazır</span>
              <h2 class="m-0 mt-3 text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                Dakikalar içinde denetime hazır etiket dosyaları
              </h2>
            </div>

            <div class="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              @for (item of steps; track item.step) {
                <article class="odv-card relative p-6">
                  <span class="font-mono text-3xl font-black text-indigo-500/25 dark:text-indigo-400/30">
                    {{ item.step }}
                  </span>
                  <h3 class="mb-2 mt-3 text-lg font-extrabold text-slate-900 dark:text-white">
                    {{ item.title }}
                  </h3>
                  <p class="m-0 text-sm leading-6 text-slate-500 dark:text-slate-400">
                    {{ item.desc }}
                  </p>
                </article>
              }
            </div>
          </div>
        </section>

        <!-- Final Gradient CTA Banner -->
        <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 p-8 text-white shadow-2xl shadow-indigo-500/25 sm:p-12">
            <div class="pointer-events-none absolute -end-20 -top-20 size-72 rounded-full bg-white/15 blur-3xl" aria-hidden="true"></div>
            <div class="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div class="max-w-2xl">
                <span class="inline-flex rounded-full bg-white/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white">
                  Hemen Başlayın
                </span>
                <h2 class="m-0 mt-4 text-3xl font-black tracking-tight text-white sm:text-4xl">
                  Etiket uyumluluğunu şansa bırakmayın.
                </h2>
                <p class="mb-0 mt-3 text-sm leading-6 text-white/90 sm:text-base">
                  14 günlük ücretsiz deneme ile ilk ürün kartınızı ve canlı etiket önizlemenizi şimdi oluşturun.
                </p>
              </div>
              <div class="flex flex-wrap items-center gap-3">
                <a
                  routerLink="/login"
                  class="inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-6 text-sm font-extrabold text-indigo-700 shadow-lg transition hover:bg-indigo-50"
                >
                  <span>Üye Ol</span>
                  <span class="material-symbols-rounded directional-icon !text-lg" aria-hidden="true">arrow_forward</span>
                </a>
                <a
                  routerLink="/login"
                  class="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
                >
                  <span>Giriş Yap</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <!-- Footer -->
      <footer class="border-t border-slate-200/80 bg-white py-8 dark:border-slate-800 dark:bg-[#060916]">
        <div class="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 dark:text-slate-400 sm:flex-row sm:px-6 lg:px-8">
          <div class="flex items-center gap-2">
            <strong class="font-extrabold text-slate-800 dark:text-white">Odivon {{ product.name }}</strong>
            <span>·</span>
            <span class="font-mono">v{{ version.current.version }}</span>
          </div>
          <div class="flex flex-wrap items-center gap-5 font-semibold">
            <a routerLink="/login" class="transition hover:text-indigo-600 dark:hover:text-indigo-400">Giriş Yap</a>
            <a routerLink="/login" class="transition hover:text-indigo-600 dark:hover:text-indigo-400">Üye Ol</a>
            <a routerLink="/legal/terms" class="transition hover:text-indigo-600 dark:hover:text-indigo-400">Kullanım Koşulları</a>
            <a routerLink="/legal/privacy" class="transition hover:text-indigo-600 dark:hover:text-indigo-400">Gizlilik</a>
          </div>
        </div>
      </footer>
    </div>
  `,
})
export class LandingPage {
  readonly auth = inject(AuthStore);
  readonly version = inject(VersionStore);
  readonly product = PRODUCT;
  readonly samples = SAMPLE_LABELS;
  readonly features = FEATURES;
  readonly steps = STEPS;
  readonly selectedSampleId = signal<string>('granola');
  readonly dark = signal(this.initialTheme());

  readonly activeSample = computed(
    () => this.samples.find((s) => s.id === this.selectedSampleId()) ?? this.samples[0],
  );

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
