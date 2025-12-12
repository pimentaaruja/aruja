/**
 * GoldSignal Pro - Icon Resource Dictionary
 * Central registry for all application icons and assets
 * 
 * Usage:
 * import { ICONS, SOUNDS, COLORS } from '@/assets/IconResources';
 * 
 * <img src={ICONS.UI.SIGNAL_BULLISH} alt="Bullish Signal" />
 * playSound(SOUNDS.TP_HIT);
 */

// ============================================================================
// ICON ASSET PATHS
// ============================================================================

export const ICONS = {
  // App Icons
  APP: {
    MAIN_256: '/assets/icons/app/icon-256.svg',
    TASKBAR_128: '/assets/icons/app/icon-128.ico',
    TRAY_64: '/assets/icons/app/icon-64.ico',
    FAVICON_32: '/assets/icons/app/favicon.ico',
    RETINA_512: '/assets/icons/app/icon-512.png',
    MACOS_ICNS: '/assets/icons/app/icon.icns',
  },

  // UI Icons
  UI: {
    SIGNAL_BULLISH: '/assets/icons/ui/signal-bullish.svg',
    SIGNAL_BEARISH: '/assets/icons/ui/signal-bearish.svg',
    CHART_CANDLE: '/assets/icons/ui/chart-candle.svg',
    SHIELD_RISK: '/assets/icons/ui/shield-risk.svg',
    TELEGRAM: '/assets/icons/ui/telegram.svg',
    SETTINGS_GEAR: '/assets/icons/ui/settings-gear.svg',
    JOURNAL_NOTEBOOK: '/assets/icons/ui/journal-notebook.svg',
    STRATEGY_LIGHTBULB: '/assets/icons/ui/strategy-lightbulb.svg',
    REAL_YIELD: '/assets/icons/ui/real-yield.svg',
    CORRELATION: '/assets/icons/ui/correlation.svg',
    EXPORT_DOWNLOAD: '/assets/icons/ui/export-download.svg',
    UPDATE_REFRESH: '/assets/icons/ui/update-refresh.svg',
    CLOSE_X: '/assets/icons/ui/close-x.svg',
    MENU_HAMBURGER: '/assets/icons/ui/menu-hamburger.svg',
    BACK_ARROW: '/assets/icons/ui/back-arrow.svg',
    COPY: '/assets/icons/ui/copy.svg',
  },

  // Status Icons
  STATUS: {
    CONNECTED: '/assets/icons/status/status-connected.svg',
    DISCONNECTED: '/assets/icons/status/status-disconnected.svg',
    ALERT: '/assets/icons/status/alert-notification.svg',
    WARNING: '/assets/icons/status/warning-triangle.svg',
  },
} as const;

// ============================================================================
// SOUND ASSET PATHS
// ============================================================================

export const SOUNDS = {
  TP_HIT: '/assets/sounds/tp-hit.wav',
  SL_HIT: '/assets/sounds/sl-hit.wav',
  ALERT: '/assets/sounds/alert.wav',
  SIGNAL: '/assets/sounds/signal.wav',
  SUCCESS_CHIME: '/assets/sounds/success-chime.wav',
  ERROR_BEEP: '/assets/sounds/error-beep.wav',
} as const;

// ============================================================================
// ANIMATION ASSET PATHS
// ============================================================================

export const ANIMATIONS = {
  SPINNER_LOADING: '/assets/animations/spinner-loading.svg',
  CONFETTI_SPRITES: '/assets/animations/confetti-sprites.png',
} as const;

// ============================================================================
// BACKGROUND ASSET PATHS
// ============================================================================

export const BACKGROUNDS = {
  GRADIENT_ACRYLIC: '/assets/backgrounds/gradient-acrylic.svg',
  PATTERN_DOTS: '/assets/backgrounds/pattern-dots.svg',
} as const;

// ============================================================================
// COLOR PALETTE
// ============================================================================

export const COLORS = {
  // Primary Gold Brand Colors
  GOLD: {
    PRIMARY: '#FFD700',    // Main brand color
    LIGHT: '#FFE55C',      // Lighter shade for gradients
    DARK: '#FFA500',       // Darker shade for shadows
  },

  // Status Colors
  STATUS: {
    SUCCESS: '#90EE90',       // Light green for connected
    SUCCESS_DARK: '#228B22',  // Dark green for solid state
    ERROR: '#FF6B6B',         // Light red for errors
    ERROR_DARK: '#CC0000',    // Dark red for critical
    WARNING: '#FFD700',       // Gold for warnings
    WARNING_DARK: '#FF8C00',  // Orange for emphasis
  },

  // Background Colors
  BACKGROUND: {
    DARK: '#1a1a2e',      // Primary dark background
    CARD: '#1e3a5f',      // Card/elevated background
    OVERLAY: 'rgba(26, 26, 46, 0.9)', // Modal overlay
  },

  // Text Colors
  TEXT: {
    PRIMARY: '#FFFFFF',    // Main text
    SECONDARY: '#808080',  // Muted text
    MUTED: '#606060',      // Very muted text
  },
} as const;

// ============================================================================
// ICON SIZE PRESETS
// ============================================================================

export const ICON_SIZES = {
  XS: '16px',     // Badges, indicators
  SM: '24px',     // Small UI elements
  MD: '32px',     // Standard UI elements
  LG: '48px',     // Large buttons
  XL: '64px',     // Header icons
  APP: '256px',   // App icon
} as const;

// ============================================================================
// SOUND VOLUME LEVELS
// ============================================================================

export const SOUND_VOLUMES = {
  MUTED: 0.0,
  QUIET: 0.3,
  NORMAL: 0.7,
  LOUD: 1.0,
} as const;

// ============================================================================
// ICON METADATA
// ============================================================================

export interface IconMetadata {
  name: string;
  category: 'app' | 'ui' | 'status' | 'animation' | 'background';
  description: string;
  defaultSize: string;
  accessible: boolean;
  tags: string[];
}

export const ICON_METADATA: Record<string, IconMetadata> = {
  // Signals
  'signal-bullish': {
    name: 'Bullish Signal',
    category: 'ui',
    description: 'Uptrend indicator with gold accent for buy signals',
    defaultSize: ICON_SIZES.MD,
    accessible: true,
    tags: ['trading', 'signal', 'bullish', 'trend', 'up'],
  },
  'signal-bearish': {
    name: 'Bearish Signal',
    category: 'ui',
    description: 'Downtrend indicator in red for sell signals',
    defaultSize: ICON_SIZES.MD,
    accessible: true,
    tags: ['trading', 'signal', 'bearish', 'trend', 'down'],
  },

  // Charts & Analysis
  'chart-candle': {
    name: 'Candlestick Chart',
    category: 'ui',
    description: 'Candlestick pattern icon for price analysis',
    defaultSize: ICON_SIZES.MD,
    accessible: true,
    tags: ['chart', 'candle', 'price', 'analysis', 'technical'],
  },
  'correlation': {
    name: 'Correlation',
    category: 'ui',
    description: 'Correlated trends indicator',
    defaultSize: ICON_SIZES.MD,
    accessible: true,
    tags: ['analysis', 'correlation', 'relationship'],
  },
  'real-yield': {
    name: 'Real Yield',
    category: 'ui',
    description: 'Yield metrics and percentage returns',
    defaultSize: ICON_SIZES.MD,
    accessible: true,
    tags: ['yield', 'percentage', 'returns', 'profit'],
  },

  // Risk Management
  'shield-risk': {
    name: 'Risk Shield',
    category: 'ui',
    description: 'Risk management and protection indicator',
    defaultSize: ICON_SIZES.MD,
    accessible: true,
    tags: ['risk', 'shield', 'protection', 'management'],
  },

  // Features
  'journal-notebook': {
    name: 'Trading Journal',
    category: 'ui',
    description: 'Trade journal and note-taking',
    defaultSize: ICON_SIZES.MD,
    accessible: true,
    tags: ['journal', 'notebook', 'notes', 'records'],
  },
  'strategy-lightbulb': {
    name: 'Strategy Ideas',
    category: 'ui',
    description: 'Strategy planning and ideas',
    defaultSize: ICON_SIZES.MD,
    accessible: true,
    tags: ['strategy', 'idea', 'planning', 'innovation'],
  },
  'telegram': {
    name: 'Telegram',
    category: 'ui',
    description: 'Telegram messaging integration',
    defaultSize: ICON_SIZES.MD,
    accessible: true,
    tags: ['messaging', 'telegram', 'notifications', 'alerts'],
  },

  // Control & Navigation
  'settings-gear': {
    name: 'Settings',
    category: 'ui',
    description: 'Application settings and configuration',
    defaultSize: ICON_SIZES.MD,
    accessible: true,
    tags: ['settings', 'configuration', 'preferences'],
  },
  'export-download': {
    name: 'Export/Download',
    category: 'ui',
    description: 'Export data and download functionality',
    defaultSize: ICON_SIZES.MD,
    accessible: true,
    tags: ['export', 'download', 'save', 'backup'],
  },
  'update-refresh': {
    name: 'Refresh/Update',
    category: 'ui',
    description: 'Refresh data or update application',
    defaultSize: ICON_SIZES.MD,
    accessible: true,
    tags: ['refresh', 'update', 'reload', 'sync'],
  },
  'menu-hamburger': {
    name: 'Menu',
    category: 'ui',
    description: 'Navigation menu toggle',
    defaultSize: ICON_SIZES.MD,
    accessible: true,
    tags: ['menu', 'navigation', 'toggle'],
  },
  'back-arrow': {
    name: 'Back',
    category: 'ui',
    description: 'Navigation back button',
    defaultSize: ICON_SIZES.SM,
    accessible: true,
    tags: ['navigation', 'back', 'previous'],
  },
  'close-x': {
    name: 'Close',
    category: 'ui',
    description: 'Close dialog or panel',
    defaultSize: ICON_SIZES.SM,
    accessible: true,
    tags: ['close', 'dismiss', 'cancel'],
  },
  'copy': {
    name: 'Copy',
    category: 'ui',
    description: 'Copy to clipboard',
    defaultSize: ICON_SIZES.SM,
    accessible: true,
    tags: ['copy', 'clipboard', 'duplicate'],
  },

  // Status Indicators
  'status-connected': {
    name: 'Connected',
    category: 'status',
    description: 'Connection active and stable',
    defaultSize: ICON_SIZES.SM,
    accessible: true,
    tags: ['status', 'connected', 'online', 'active'],
  },
  'status-disconnected': {
    name: 'Disconnected',
    category: 'status',
    description: 'Connection lost or offline',
    defaultSize: ICON_SIZES.SM,
    accessible: true,
    tags: ['status', 'disconnected', 'offline', 'error'],
  },
  'alert-notification': {
    name: 'Alert',
    category: 'status',
    description: 'Alert or notification message',
    defaultSize: ICON_SIZES.SM,
    accessible: true,
    tags: ['alert', 'notification', 'warning', 'bell'],
  },
  'warning-triangle': {
    name: 'Warning',
    category: 'status',
    description: 'Warning or caution indicator',
    defaultSize: ICON_SIZES.SM,
    accessible: true,
    tags: ['warning', 'caution', 'alert', 'risk'],
  },

  // Animations
  'spinner-loading': {
    name: 'Loading Spinner',
    category: 'animation',
    description: 'Animated loading spinner',
    defaultSize: ICON_SIZES.MD,
    accessible: true,
    tags: ['animation', 'loading', 'spinner', 'progress'],
  },
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Get icon metadata by icon name
 */
export function getIconMetadata(iconName: string): IconMetadata | undefined {
  return ICON_METADATA[iconName.toLowerCase()];
}

/**
 * Get all icons in a specific category
 */
export function getIconsByCategory(category: string): Record<string, IconMetadata> {
  return Object.entries(ICON_METADATA).reduce((acc, [key, value]) => {
    if (value.category === category) {
      acc[key] = value;
    }
    return acc;
  }, {} as Record<string, IconMetadata>);
}

/**
 * Search icons by tags
 */
export function searchIconsByTags(tags: string[]): Record<string, IconMetadata> {
  return Object.entries(ICON_METADATA).reduce((acc, [key, value]) => {
    if (tags.some(tag => value.tags.includes(tag.toLowerCase()))) {
      acc[key] = value;
    }
    return acc;
  }, {} as Record<string, IconMetadata>);
}

// ============================================================================
// TYPE EXPORTS
// ============================================================================

export type IconCategory = typeof ICONS.UI | typeof ICONS.STATUS | typeof ICONS.APP;
export type IconKey = keyof typeof ICONS.UI | keyof typeof ICONS.STATUS | keyof typeof ICONS.APP;
export type SoundKey = keyof typeof SOUNDS;
export type ColorKey = keyof typeof COLORS;

// ============================================================================
// CONSTANTS
// ============================================================================

/**
 * Animation duration constants (in milliseconds)
 */
export const ANIMATION_DURATION = {
  INSTANT: 0,
  FAST: 150,
  NORMAL: 300,
  SLOW: 500,
  TRANSITION: 300,
  SPINNER: 2000,
} as const;

/**
 * Z-index scale for layering
 */
export const Z_INDEX = {
  BACKGROUND: 0,
  CONTENT: 10,
  DROPDOWN: 100,
  STICKY: 1020,
  FIXED: 1030,
  MODAL_BACKDROP: 1040,
  MODAL: 1050,
  POPOVER: 1060,
  TOOLTIP: 1070,
} as const;

export default {
  ICONS,
  SOUNDS,
  ANIMATIONS,
  BACKGROUNDS,
  COLORS,
  ICON_SIZES,
  SOUND_VOLUMES,
  ANIMATION_DURATION,
  Z_INDEX,
};
