import { Injectable, Pipe, PipeTransform, computed, inject, signal } from '@angular/core';

export type SupportedLang = 'tr' | 'en' | 'de' | 'fr' | 'es' | 'it' | 'nl' | 'ar';
export type Direction = 'ltr' | 'rtl';

export interface LanguageOption {
  readonly code: SupportedLang;
  readonly nativeName: string;
  readonly flag: string;
  readonly dir: Direction;
}

export const LANGUAGES: readonly LanguageOption[] = [
  { code: 'tr', nativeName: 'Türkçe', flag: '🇹🇷', dir: 'ltr' },
  { code: 'en', nativeName: 'English', flag: '🇬🇧', dir: 'ltr' },
  { code: 'de', nativeName: 'Deutsch', flag: '🇩🇪', dir: 'ltr' },
  { code: 'fr', nativeName: 'Français', flag: '🇫🇷', dir: 'ltr' },
  { code: 'es', nativeName: 'Español', flag: '🇪🇸', dir: 'ltr' },
  { code: 'it', nativeName: 'Italiano', flag: '🇮🇹', dir: 'ltr' },
  { code: 'nl', nativeName: 'Nederlands', flag: '🇳🇱', dir: 'ltr' },
  { code: 'ar', nativeName: 'العربية', flag: '🇦🇪', dir: 'rtl' },
];

const TR: Record<string, string> = {
  'nav.overview': 'Genel Bakış',
  'nav.products': 'Ürünler',
  'nav.recipes': 'Reçeteler',
  'nav.allergens': 'Alerjen Kontrolü',
  'nav.nutrition': 'Besin Değerleri',
  'nav.approvals': 'Etiket Onayları',
  'nav.activity': 'Aktiviteler',
  'nav.billing': 'Abonelik',
  'nav.settings': 'Ayarlar',
  'nav.audit': 'Denetim İzi',
  'nav.groupWorkspace': 'Çalışma alanı',
  'nav.groupCompliance': 'Uyum',
  'nav.groupAccount': 'Hesap',
  'common.search': 'Ad, kod veya açıklama ara…',
  'common.new': 'Yeni Kayıt',
  'common.active': 'Aktif',
  'common.archive': 'Arşiv',
  'common.save': 'Kaydet',
  'common.cancel': 'Vazgeç',
  'common.close': 'Kapat',
  'common.language': 'Dil seçin',
  'dashboard.live': 'Canlı Uyum Radarı',
  'dashboard.online': 'Çevrimiçi',
  'dashboard.health': 'Sistem Durumu',
  'dashboard.capacity': 'Tamamlanma',
  'dashboard.today': 'Bugünkü İşlem',
  'product.category': 'Gıda etiketi ve mevzuat uygunluğu',
  'product.tagline': 'Her etiket doğru, izlenebilir ve pazara hazır.',
  'product.promise':
    'İçerik, alerjen, besin değeri ve zorunlu beyan kontrollerini ürün yaşam döngüsü boyunca tek akışta yönetin.',
  'table.name': 'Kayıt',
  'table.status': 'Durum',
  'empty.title': 'Henüz kayıt yok',
  'empty.body': 'İlk kaydı oluşturarak iş akışını başlatın.',
  'update.badgeRequired': 'Yeni Sürüm Mevcut',
  'update.badgeCurrent': 'Sistem Güncel',
  'update.title': 'Uygulama güncellemesi hazır',
  'update.infoTitle': 'Odivon Platformu Sürüm Bilgisi',
  'update.body': 'Güvenli biçimde en güncel sürüme geçin.',
  'update.current': 'Mevcut Sürüm',
  'update.next': 'Yeni Sürüm',
  'update.notesTitle': 'Yenilikler ve İyileştirmeler',
  'update.sessionResetHint': 'Güvenliğiniz için güncelleme sırasında çerezler temizlenir ve giriş ekranına yönlendirilirsiniz.',
  'update.action': 'Güncelle ve Giriş Yap',
  'update.updating': 'Güncelleniyor…',
  'update.statusOnline': 'Güncel sürüm',
  'update.statusAvailable': 'Güncelleme var',
  'auth.updatedNotice': 'Uygulama yeni sürüme güncellendi. Çerezler ve oturum temizlendi, lütfen tekrar giriş yapın.',
  'drawer.title': 'Yeni Kayıt Oluştur',
  'drawer.name': 'Kayıt adı',
};

const EN: Record<string, string> = {
  'nav.overview': 'Overview',
  'nav.products': 'Products',
  'nav.recipes': 'Recipes',
  'nav.allergens': 'Allergen Control',
  'nav.nutrition': 'Nutrition',
  'nav.approvals': 'Label Approvals',
  'nav.activity': 'Activity',
  'nav.billing': 'Subscription',
  'nav.settings': 'Settings',
  'nav.audit': 'Audit Trail',
  'nav.groupWorkspace': 'Workspace',
  'nav.groupCompliance': 'Compliance',
  'nav.groupAccount': 'Account',
  'common.search': 'Search by name, code or description…',
  'common.new': 'New Record',
  'common.active': 'Active',
  'common.archive': 'Archive',
  'common.save': 'Save',
  'common.cancel': 'Cancel',
  'common.close': 'Close',
  'common.language': 'Select language',
  'dashboard.live': 'Live Compliance Radar',
  'dashboard.online': 'Online',
  'dashboard.health': 'System Status',
  'dashboard.capacity': 'Completion',
  'dashboard.today': 'Today',
  'product.category': 'Food labeling and regulatory compliance',
  'product.tagline': 'Every label accurate, traceable and market-ready.',
  'product.promise':
    'Manage ingredients, allergens, nutrition facts and mandatory declarations in one traceable workflow.',
  'table.name': 'Record',
  'table.status': 'Status',
  'empty.title': 'No records yet',
  'empty.body': 'Create the first record to begin.',
  'update.badgeRequired': 'New Version Available',
  'update.badgeCurrent': 'Up to Date',
  'update.title': 'Application update ready',
  'update.infoTitle': 'Odivon Platform Version Info',
  'update.body': 'Move safely to the latest version.',
  'update.current': 'Current Version',
  'update.next': 'New Version',
  'update.notesTitle': 'What’s New & Improvements',
  'update.sessionResetHint': 'For your security, cookies and session data will be cleared and you will be redirected to sign in.',
  'update.action': 'Update & Sign In',
  'update.updating': 'Updating…',
  'update.statusOnline': 'Up to date',
  'update.statusAvailable': 'Update ready',
  'auth.updatedNotice': 'The app was updated to a new version. Cookies and session were cleared; please sign in again.',
  'drawer.title': 'Create New Record',
  'drawer.name': 'Record name',
};

const OTHER_TRANSLATIONS: Record<Exclude<SupportedLang, 'tr' | 'en'>, Record<string, string>> = {
  de: {
    'nav.overview': 'Übersicht',
    'nav.products': 'Produkte',
    'nav.recipes': 'Rezepturen',
    'nav.allergens': 'Allergenkontrolle',
    'nav.nutrition': 'Nährwerte',
    'nav.approvals': 'Etikettenfreigaben',
    'nav.activity': 'Aktivitäten',
    'nav.audit': 'Prüfpfad',
    'nav.billing': 'Abonnement',
    'nav.settings': 'Einstellungen',
    'nav.groupWorkspace': 'Arbeitsbereich',
    'nav.groupCompliance': 'Compliance',
    'nav.groupAccount': 'Konto',
    'common.cancel': 'Abbrechen',
    'common.close': 'Schließen',
    'common.save': 'Speichern',
    'common.language': 'Sprache wählen',
    'dashboard.live': 'Live-Compliance-Radar',
    'dashboard.online': 'Online',
    'update.action': 'Jetzt aktualisieren',
  },
  fr: {
    'nav.overview': 'Vue d’ensemble',
    'nav.products': 'Produits',
    'nav.recipes': 'Recettes',
    'nav.allergens': 'Contrôle des allergènes',
    'nav.nutrition': 'Valeurs nutritionnelles',
    'nav.approvals': 'Approbations d’étiquettes',
    'nav.activity': 'Activité',
    'nav.audit': 'Piste d’audit',
    'nav.billing': 'Abonnement',
    'nav.settings': 'Paramètres',
    'nav.groupWorkspace': 'Espace de travail',
    'nav.groupCompliance': 'Conformité',
    'nav.groupAccount': 'Compte',
    'common.cancel': 'Annuler',
    'common.close': 'Fermer',
    'common.save': 'Enregistrer',
    'common.language': 'Choisir la langue',
    'dashboard.live': 'Radar de conformité',
    'dashboard.online': 'En ligne',
    'update.action': 'Mettre à jour',
  },
  es: {
    'nav.overview': 'Resumen',
    'nav.products': 'Productos',
    'nav.recipes': 'Recetas',
    'nav.allergens': 'Control de alérgenos',
    'nav.nutrition': 'Nutrición',
    'nav.approvals': 'Aprobaciones de etiquetas',
    'nav.activity': 'Actividad',
    'nav.audit': 'Registro de auditoría',
    'nav.billing': 'Suscripción',
    'nav.settings': 'Configuración',
    'nav.groupWorkspace': 'Espacio de trabajo',
    'nav.groupCompliance': 'Cumplimiento',
    'nav.groupAccount': 'Cuenta',
    'common.cancel': 'Cancelar',
    'common.close': 'Cerrar',
    'common.save': 'Guardar',
    'common.language': 'Seleccionar idioma',
    'dashboard.live': 'Radar de cumplimiento',
    'dashboard.online': 'En línea',
    'update.action': 'Actualizar ahora',
  },
  it: {
    'nav.overview': 'Panoramica',
    'nav.products': 'Prodotti',
    'nav.recipes': 'Ricette',
    'nav.allergens': 'Controllo allergeni',
    'nav.nutrition': 'Valori nutrizionali',
    'nav.approvals': 'Approvazioni etichette',
    'nav.activity': 'Attività',
    'nav.audit': 'Registro di audit',
    'nav.billing': 'Abbonamento',
    'nav.settings': 'Impostazioni',
    'nav.groupWorkspace': 'Area di lavoro',
    'nav.groupCompliance': 'Conformità',
    'nav.groupAccount': 'Account',
    'common.cancel': 'Annulla',
    'common.close': 'Chiudi',
    'common.save': 'Salva',
    'common.language': 'Seleziona lingua',
    'dashboard.live': 'Radar conformità',
    'dashboard.online': 'Online',
    'update.action': 'Aggiorna ora',
  },
  nl: {
    'nav.overview': 'Overzicht',
    'nav.products': 'Producten',
    'nav.recipes': 'Recepturen',
    'nav.allergens': 'Allergenencontrole',
    'nav.nutrition': 'Voedingswaarden',
    'nav.approvals': 'Etiketgoedkeuringen',
    'nav.activity': 'Activiteit',
    'nav.audit': 'Auditlogboek',
    'nav.billing': 'Abonnement',
    'nav.settings': 'Instellingen',
    'nav.groupWorkspace': 'Werkruimte',
    'nav.groupCompliance': 'Naleving',
    'nav.groupAccount': 'Account',
    'common.cancel': 'Annuleren',
    'common.close': 'Sluiten',
    'common.save': 'Opslaan',
    'common.language': 'Taal kiezen',
    'dashboard.live': 'Live nalevingsradar',
    'dashboard.online': 'Online',
    'update.action': 'Nu bijwerken',
  },
  ar: {
    'nav.overview': 'نظرة عامة',
    'nav.products': 'المنتجات',
    'nav.recipes': 'الوصفات',
    'nav.allergens': 'مراقبة مسببات الحساسية',
    'nav.nutrition': 'القيم الغذائية',
    'nav.approvals': 'اعتمادات الملصقات',
    'nav.activity': 'النشاط',
    'nav.audit': 'سجل التدقيق',
    'nav.billing': 'الاشتراك',
    'nav.settings': 'الإعدادات',
    'nav.groupWorkspace': 'مساحة العمل',
    'nav.groupCompliance': 'الامتثال',
    'nav.groupAccount': 'الحساب',
    'common.cancel': 'إلغاء',
    'common.close': 'إغلاق',
    'common.save': 'حفظ',
    'common.language': 'اختر اللغة',
    'dashboard.live': 'رادار الامتثال المباشر',
    'dashboard.online': 'متصل',
    'update.action': 'تحديث الآن',
  },
};

const DICTS: Record<SupportedLang, Record<string, string>> = {
  tr: TR,
  en: EN,
  de: OTHER_TRANSLATIONS.de,
  fr: OTHER_TRANSLATIONS.fr,
  es: OTHER_TRANSLATIONS.es,
  it: OTHER_TRANSLATIONS.it,
  nl: OTHER_TRANSLATIONS.nl,
  ar: OTHER_TRANSLATIONS.ar,
};

@Injectable({ providedIn: 'root' })
export class I18nStore {
  readonly currentLang = signal<SupportedLang>(this.initial());
  readonly options = LANGUAGES;
  readonly active = computed(
    () => LANGUAGES.find((x) => x.code === this.currentLang()) ?? LANGUAGES[0],
  );
  readonly dir = computed<Direction>(() => this.active().dir);

  constructor() {
    queueMicrotask(() => this.applyDocumentState());
  }

  setLanguage(lang: SupportedLang): void {
    this.currentLang.set(lang);
    try {
      localStorage.setItem('odivon:preferred_lang', lang);
    } catch {
      /* storage unavailable */
    }
    this.applyDocumentState();
  }

  /** Multi-tier fallback: Selected language -> Turkish default -> Key, with optional parameter interpolation. */
  t(key: string, params?: Record<string, string | number>): string {
    const raw = DICTS[this.currentLang()][key] ?? TR[key] ?? key;
    if (!params) return raw;
    return raw.replace(/\{{1,2}\s*([\w]+)\s*\}{1,2}/g, (_, param: string) =>
      params[param] !== undefined ? String(params[param]) : '',
    );
  }

  private initial(): SupportedLang {
    try {
      const value = localStorage.getItem('odivon:preferred_lang') as SupportedLang | null;
      return LANGUAGES.some((x) => x.code === value) ? value! : 'tr';
    } catch {
      return 'tr';
    }
  }

  private applyDocumentState(): void {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = this.currentLang();
    document.documentElement.dir = this.active().dir;
    document.documentElement.classList.toggle('rtl', this.active().dir === 'rtl');
  }
}

@Pipe({ name: 't', pure: false })
export class TranslatePipe implements PipeTransform {
  private readonly i18n = inject(I18nStore);
  transform(key: string | null | undefined, params?: Record<string, string | number>): string {
    if (!key) return '';
    this.i18n.currentLang();
    return this.i18n.t(key, params);
  }
}
