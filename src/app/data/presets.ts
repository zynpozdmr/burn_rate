import { CardCampaign, PlatformPreset } from '../interfaces';

export const DEFAULT_USD_TRY_RATE = 34.5;

export const PLATFORM_PRESETS: PlatformPreset[] = [
  {
    id: 'netflix',
    name: 'Netflix',
    category: 'streaming',
    brandColor: '#E50914',
    plans: [
      { id: 'netflix-temel', name: 'Temel', priceTry: 259.99, billingCycle: 'monthly' },
      { id: 'netflix-standart', name: 'Standart', priceTry: 389.99, billingCycle: 'monthly' },
      { id: 'netflix-premium', name: 'Premium', priceTry: 499.99, billingCycle: 'monthly' }
    ]
  },
  {
    id: 'spotify',
    name: 'Spotify',
    category: 'music',
    brandColor: '#1DB954',
    plans: [
      { id: 'spotify-ogrenci', name: 'Öğrenci', priceTry: 60, billingCycle: 'monthly' },
      { id: 'spotify-bireysel', name: 'Bireysel', priceTry: 115, billingCycle: 'monthly' },
      { id: 'spotify-duo', name: 'Duo', priceTry: 159, billingCycle: 'monthly' },
      { id: 'spotify-aile', name: 'Aile', priceTry: 199, billingCycle: 'monthly' }
    ]
  },
  {
    id: 'youtube-premium',
    name: 'YouTube Premium',
    category: 'streaming',
    brandColor: '#FF0000',
    plans: [
      { id: 'yt-ogrenci', name: 'Öğrenci', priceTry: 79.99, billingCycle: 'monthly' },
      { id: 'yt-bireysel', name: 'Bireysel', priceTry: 119.99, billingCycle: 'monthly' },
      { id: 'yt-aile', name: 'Aile', priceTry: 239.99, billingCycle: 'monthly' },
      { id: 'yt-yillik', name: 'Yıllık', priceTry: 1199.99, billingCycle: 'yearly' }
    ]
  },
  {
    id: 'disney-plus',
    name: 'Disney+',
    category: 'streaming',
    brandColor: '#0063E5',
    plans: [
      { id: 'disney-reklamli', name: 'Reklamlı', priceTry: 249.90, billingCycle: 'monthly' },
      { id: 'disney-reklamsiz', name: 'Reklamsız', priceTry: 449.90, billingCycle: 'monthly' },
      { id: 'disney-yillik-reklamsiz', name: 'Yıllık Reklamsız', priceTry: 4499, billingCycle: 'yearly' }
    ]
  },
  {
    id: 'amazon-prime',
    name: 'Amazon Prime',
    category: 'shopping',
    brandColor: '#00A8E1',
    plans: [
      { id: 'prime-standart', name: 'Aylık', priceTry: 69.90, billingCycle: 'monthly' }
    ]
  },
  {
    id: 'icloud-plus',
    name: 'iCloud+',
    category: 'cloud',
    brandColor: '#3B82F6',
    plans: [
      { id: 'icloud-50gb', name: '50GB', priceTry: 49.99, billingCycle: 'monthly' },
      { id: 'icloud-200gb', name: '200GB', priceTry: 169.99, billingCycle: 'monthly' },
      { id: 'icloud-2tb', name: '2TB', priceTry: 549.99, billingCycle: 'monthly' }
    ]
  },
  {
    id: 'google-one',
    name: 'Google One',
    category: 'cloud',
    brandColor: '#4285F4',
    plans: [
      { id: 'google-one-100gb', name: '100GB', priceTry: 84.99, billingCycle: 'monthly' }
    ]
  },
  {
    id: 'claude-pro',
    name: 'Claude Pro',
    category: 'ai',
    brandColor: '#D97757',
    plans: [
      { id: 'claude-pro-monthly', name: 'Pro', priceTry: 950, billingCycle: 'monthly' }
    ]
  },
  {
    id: 'chatgpt-plus',
    name: 'ChatGPT Plus',
    category: 'ai',
    brandColor: '#10A37F',
    plans: [
      { id: 'chatgpt-plus-monthly', name: 'Plus', priceTry: 750, billingCycle: 'monthly' }
    ]
  }
];

export const CARD_CAMPAIGNS: CardCampaign[] = [
  {
    id: 'istanbulkart-plus',
    bankName: 'BELBİM',
    cardName: 'İstanbulkart Plus',
    badgeColor: '#0EA5E9',
    appliesToAllPlatforms: false,
    defaultRatePercent: 50,
    monthlyPoolCapTry: 250,
    summaryRule: 'Netflix, HBO Max, YouTube, Disney+, Exxen ve Spotify için %50 iade, aylık maks 250₺ toplam havuz',
    eligiblePlatformIds: ['netflix', 'hbo-max', 'youtube-premium', 'disney-plus', 'exxen', 'spotify']
  },
  {
    id: 'enpara-kredi-karti',
    bankName: 'Enpara.com',
    cardName: 'Enpara Kredi Kartı',
    badgeColor: '#EC4899',
    appliesToAllPlatforms: false,
    defaultRatePercent: 50,
    monthlyPoolCapTry: 150,
    summaryRule: 'Netflix, Spotify ve YouTube için %50 iade, aylık maks 150₺ havuz',
    eligiblePlatformIds: ['netflix', 'spotify', 'youtube-premium']
  },
  {
    id: 'papara-card',
    bankName: 'Papara',
    cardName: 'Papara Card',
    badgeColor: '#F59E0B',
    appliesToAllPlatforms: false,
    defaultRatePercent: 0,
    monthlyPoolCapTry: null,
    summaryRule: 'YouTube 50₺, Claude Pro 250₺, Google One %25 maks 50₺ sabit nakit iade',
    eligiblePlatformIds: ['youtube-premium', 'claude-pro', 'google-one'],
    platformRules: [
      { platformId: 'youtube-premium', mode: 'fixed', fixedAmountTry: 50 },
      { platformId: 'claude-pro', mode: 'fixed', fixedAmountTry: 250 },
      { platformId: 'google-one', mode: 'percentage', ratePercent: 25, maxCapTry: 50 }
    ]
  },
  {
    id: 'hayat-finans-biz',
    bankName: 'Hayat Finans',
    cardName: 'Hayat Finans Biz Kart',
    badgeColor: '#10B981',
    appliesToAllPlatforms: true,
    defaultRatePercent: 75,
    monthlyPoolCapTry: 250,
    summaryRule: 'Dijital platformlar için %75 iade, aylık maks 250₺ havuz',
    eligiblePlatformIds: []
  },
  {
    id: 'other-card',
    bankName: 'Standart',
    cardName: 'Diğer Kart',
    badgeColor: '#64748B',
    appliesToAllPlatforms: false,
    defaultRatePercent: 0,
    monthlyPoolCapTry: 0,
    summaryRule: 'Nakit iade kampanyası yok (%0)',
    eligiblePlatformIds: []
  }
];
