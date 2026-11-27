/**
 * Inline SVG icons for each platform.
 * All icons are brand-accurate but hand-crafted inline SVG (no external assets).
 * Sized at 32×32 viewBox; rendered at w-8 h-8.
 */
export const PLATFORM_ICONS: Record<string, string> = {

  // ── Netflix (N lettermark, red) ──────────────────────────────────────────
  'netflix': `<svg viewBox="0 0 32 32" width="32" height="32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M10 6v20l4.5-12.5V26h2L21 6h-2l-3.5 9.5V6H10z" fill="#E50914"/>
  </svg>`,

  // ── Spotify (speaker wave circles, green) ────────────────────────────────
  'spotify': `<svg viewBox="0 0 32 32" width="32" height="32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="16" cy="16" r="12" fill="#1DB954"/>
    <path d="M10.5 20c3-1.5 7-1.5 10 0M9.5 16.5c3.5-1.8 8.5-1.8 12 0M11 13c3-1.2 6-1.2 9 0" stroke="#000" stroke-width="1.5" stroke-linecap="round"/>
  </svg>`,

  // ── YouTube Premium (play triangle, red) ─────────────────────────────────
  'youtube-premium': `<svg viewBox="0 0 32 32" width="32" height="32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="4" y="8" width="24" height="16" rx="4" fill="#FF0000"/>
    <path d="M13.5 12.5l7 3.5-7 3.5V12.5z" fill="#fff"/>
  </svg>`,

  // ── Disney+ (D wordmark, blue) ───────────────────────────────────────────
  'disney-plus': `<svg viewBox="0 0 32 32" width="32" height="32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="32" height="32" rx="6" fill="#0063E5"/>
    <path d="M8 10h4c3.3 0 5.5 2 5.5 6s-2.2 6-5.5 6H8V10zm3 9h1c1.7 0 2.7-1.1 2.7-3s-1-3-2.7-3h-1v6z" fill="#fff"/>
    <path d="M22 14v4h-2v-4h-2v-2h6v2h-2z" fill="#fff"/>
  </svg>`,

  // ── Amazon Prime (smile arrow, sky blue) ─────────────────────────────────
  'amazon-prime': `<svg viewBox="0 0 32 32" width="32" height="32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="32" height="32" rx="6" fill="#00A8E1"/>
    <text x="16" y="18" text-anchor="middle" font-size="10" font-weight="700" fill="#fff" font-family="Arial,sans-serif">prime</text>
    <path d="M10 22c3-2 10-2 13 0" stroke="#FF9900" stroke-width="2" stroke-linecap="round"/>
  </svg>`,

  // ── iCloud+ (cloud, blue gradient) ───────────────────────────────────────
  'icloud-plus': `<svg viewBox="0 0 32 32" width="32" height="32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M22 20H10a4 4 0 0 1-.5-8 6 6 0 0 1 11.5-1.5A4.5 4.5 0 0 1 22 20z" fill="#3B82F6"/>
    <path d="M15 17v3M13 19l2 2 2-2" stroke="#fff" stroke-width="1.5" stroke-linecap="square"/>
  </svg>`,

  // ── Google One (coloured G) ───────────────────────────────────────────────
  'google-one': `<svg viewBox="0 0 32 32" width="32" height="32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M16 7a9 9 0 1 0 9 9h-9V12h13a13 13 0 1 1-13-13v8z" fill="#4285F4"/>
    <path d="M16 7V1A13 13 0 0 1 29 16H16z" fill="#EA4335"/>
    <path d="M16 16h13a13 13 0 0 1-13 13z" fill="#34A853"/>
    <path d="M16 29A13 13 0 0 1 3 16H16z" fill="#FBBC05"/>
  </svg>`,

  // ── Claude Pro (Anthropic logomark, terracotta) ──────────────────────────
  'claude-pro': `<svg viewBox="0 0 32 32" width="32" height="32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="32" height="32" rx="6" fill="#D97757"/>
    <path d="M16 8c-1 0-2 .6-2.6 1.6L7.5 21h3.1l1.5-2.8h7.8l1.5 2.8h3.1L18.6 9.6C18 8.6 17 8 16 8zm0 4.3l2.5 4.7h-5l2.5-4.7z" fill="#fff"/>
  </svg>`,

  // ── ChatGPT Plus (OpenAI logo style) ──────────────────────────────────────
  'chatgpt-plus': `<svg viewBox="0 0 32 32" width="32" height="32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="32" height="32" rx="6" fill="#10A37F"/>
    <path d="M16 8a6.5 6.5 0 0 0-5.76 9.56L8 23l5.56-2.19A6.5 6.5 0 1 0 16 8zm0 11.5a5 5 0 1 1 0-10 5 5 0 0 1 0 10z" fill="#fff"/>
  </svg>`,

};
