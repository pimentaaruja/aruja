/**
 * GoldSignal Pro - Icon Component
 * Reusable icon component with built-in theming and styling
 * 
 * Usage:
 * <Icon name="signal-bullish" size="md" />
 * <Icon src={ICONS.UI.SETTINGS_GEAR} className="text-gold" />
 * <Icon icon={StatusConnected} size="sm" color="success" />
 */

import React, { CSSProperties, useMemo } from 'react';
import { ICONS, ICON_SIZES, COLORS, ICON_METADATA } from './IconResources';

// ============================================================================
// TYPES
// ============================================================================

type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'app' | (string & {});
type IconColor = 'gold' | 'success' | 'error' | 'warning' | 'text' | (string & {});
type IconCategory = 'ui' | 'status' | 'app' | 'animation';

interface IconProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  /** Icon name from ICON_METADATA */
  name?: string;
  
  /** Direct icon URL/path */
  src?: string;
  
  /** Icon component (React SVG) */
  icon?: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  
  /** Icon size preset */
  size?: IconSize;
  
  /** Icon color preset or custom hex */
  color?: IconColor;
  
  /** Additional CSS classes */
  className?: string;
  
  /** Inline styles override */
  style?: CSSProperties;
  
  /** Icon should be animated (spinner, etc) */
  animated?: boolean;
  
  /** Icon is interactive/clickable */
  interactive?: boolean;
  
  /** Icon has loading state */
  loading?: boolean;
  
  /** Icon has hover effect */
  hoverable?: boolean;
  
  /** Accessibility label */
  label?: string;
  
  /** Click handler */
  onClick?: (event: React.MouseEvent<HTMLDivElement>) => void;
}

// ============================================================================
// MAIN ICON COMPONENT
// ============================================================================

export const Icon = React.forwardRef<HTMLDivElement, IconProps>(
  (
    {
      name,
      src,
      icon: IconComponent,
      size = 'md',
      color = 'gold',
      className = '',
      style = {},
      animated = false,
      interactive = false,
      loading = false,
      hoverable = true,
      label,
      onClick,
      alt,
      ...imgProps
    },
    ref
  ) => {
    // Get icon source
    const iconSrc = useMemo(() => {
      if (src) return src;
      if (name && name in ICON_METADATA) {
        // Find icon in ICONS object
        for (const category of Object.values(ICONS)) {
          for (const [key, path] of Object.entries(category)) {
            if (key.toLowerCase() === name.toUpperCase()) {
              return path as string;
            }
          }
        }
      }
      return undefined;
    }, [src, name]);

    // Get icon size in pixels
    const iconSize = useMemo(() => {
      if (size in ICON_SIZES) {
        return ICON_SIZES[size as keyof typeof ICON_SIZES];
      }
      return size as string;
    }, [size]);

    // Get icon color
    const iconColor = useMemo(() => {
      switch (color) {
        case 'gold':
          return COLORS.GOLD.PRIMARY;
        case 'success':
          return COLORS.STATUS.SUCCESS;
        case 'error':
          return COLORS.STATUS.ERROR;
        case 'warning':
          return COLORS.STATUS.WARNING;
        case 'text':
          return COLORS.TEXT.PRIMARY;
        default:
          return color;
      }
    }, [color]);

    // Build style object
    const mergedStyle: CSSProperties = {
      width: iconSize,
      height: iconSize,
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      ...style,
    };

    // Build className
    const classNames = [
      className,
      interactive && 'cursor-pointer',
      hoverable && 'hover:opacity-80 transition-opacity',
      animated && 'animate-spin',
      loading && 'opacity-60',
    ]
      .filter(Boolean)
      .join(' ');

    // Render based on icon type
    if (IconComponent) {
      return (
        <div
          ref={ref}
          className={classNames}
          style={mergedStyle}
          onClick={onClick}
          role={interactive ? 'button' : 'img'}
          aria-label={label || name}
          tabIndex={interactive ? 0 : -1}
        >
          <IconComponent
            width={iconSize}
            height={iconSize}
            fill={iconColor}
            color={iconColor}
            style={{ pointerEvents: 'none' }}
          />
        </div>
      );
    }

    if (iconSrc) {
      return (
        <div
          ref={ref}
          className={classNames}
          style={mergedStyle}
          onClick={onClick}
          role={interactive ? 'button' : 'img'}
          aria-label={label || name || alt}
          tabIndex={interactive ? 0 : -1}
        >
          <img
            src={iconSrc}
            alt={label || name || alt || 'Icon'}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              opacity: loading ? 0.6 : 1,
              filter: color !== 'gold' ? `hue-rotate(${getHueRotation(color)}deg)` : undefined,
              pointerEvents: 'none',
            }}
            {...imgProps}
          />
        </div>
      );
    }

    return null;
  }
);

Icon.displayName = 'Icon';

// ============================================================================
// ICON BUTTON COMPONENT
// ============================================================================

interface IconButtonProps extends IconProps {
  /** Button appearance variant */
  variant?: 'ghost' | 'solid' | 'outline';
  
  /** Loading state */
  isLoading?: boolean;
  
  /** Disabled state */
  disabled?: boolean;
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      variant = 'ghost',
      isLoading = false,
      disabled = false,
      size = 'md',
      className = '',
      ...iconProps
    },
    ref
  ) => {
    const baseClasses = 'relative inline-flex items-center justify-center rounded transition-all';
    
    const variantClasses = {
      ghost: 'hover:bg-gray-200 dark:hover:bg-gray-700 active:bg-gray-300 dark:active:bg-gray-600',
      solid: 'bg-gold hover:bg-gold-dark active:bg-gold-darker text-white',
      outline: 'border border-gold text-gold hover:bg-gold hover:text-white',
    };

    const sizeClasses = {
      xs: 'p-1',
      sm: 'p-2',
      md: 'p-2.5',
      lg: 'p-3',
      xl: 'p-4',
    } as Record<IconSize, string>;

    const buttonClasses = [
      baseClasses,
      variantClasses[variant],
      sizeClasses[size as keyof typeof sizeClasses] || sizeClasses.md,
      disabled && 'opacity-50 cursor-not-allowed',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <button
        ref={ref}
        className={buttonClasses}
        disabled={disabled || isLoading}
        aria-busy={isLoading}
      >
        <Icon
          {...iconProps}
          size={size}
          loading={isLoading}
          interactive={!disabled}
        />
      </button>
    );
  }
);

IconButton.displayName = 'IconButton';

// ============================================================================
// STATUS INDICATOR COMPONENT
// ============================================================================

interface StatusIndicatorProps {
  /** Connection status */
  status: 'connected' | 'disconnected' | 'alert' | 'warning';
  
  /** Status label text */
  label?: string;
  
  /** Show animated pulse effect */
  pulse?: boolean;
  
  /** Custom className */
  className?: string;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  status,
  label,
  pulse = true,
  className = '',
}) => {
  const statusConfig = {
    connected: {
      icon: ICONS.STATUS.CONNECTED,
      color: 'success',
      label: 'Connected',
    },
    disconnected: {
      icon: ICONS.STATUS.DISCONNECTED,
      color: 'error',
      label: 'Disconnected',
    },
    alert: {
      icon: ICONS.STATUS.ALERT,
      color: 'warning',
      label: 'Alert',
    },
    warning: {
      icon: ICONS.STATUS.WARNING,
      color: 'warning',
      label: 'Warning',
    },
  };

  const config = statusConfig[status];

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="relative">
        <Icon
          src={config.icon}
          size="sm"
          color={config.color as IconColor}
        />
        {pulse && status === 'connected' && (
          <div className="absolute inset-0 animate-ping rounded-full bg-green-500 opacity-20" />
        )}
      </div>
      {label && <span className="text-sm text-gray-600 dark:text-gray-400">{label}</span>}
    </div>
  );
};

// ============================================================================
// ICON GRID COMPONENT (for Settings Preview)
// ============================================================================

interface IconGridProps {
  /** Filter by category */
  category?: IconCategory;
  
  /** Filter by search term */
  searchTerm?: string;
  
  /** Icon size in grid */
  iconSize?: IconSize;
  
  /** Custom className */
  className?: string;
  
  /** Click handler for icon selection */
  onIconSelect?: (iconName: string) => void;
}

export const IconGrid: React.FC<IconGridProps> = ({
  category,
  searchTerm = '',
  iconSize = 'lg',
  className = '',
  onIconSelect,
}) => {
  const [selectedIcon, setSelectedIcon] = React.useState<string | null>(null);

  const filteredIcons = useMemo(() => {
    return Object.entries(ICON_METADATA).filter(([name, metadata]) => {
      if (category && metadata.category !== category) return false;
      if (
        searchTerm &&
        !name.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !metadata.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !metadata.tags.some(tag => tag.includes(searchTerm.toLowerCase()))
      ) {
        return false;
      }
      return true;
    });
  }, [category, searchTerm]);

  const handleIconClick = (name: string) => {
    setSelectedIcon(name);
    onIconSelect?.(name);
  };

  return (
    <div className={`grid gap-4 grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 ${className}`}>
      {filteredIcons.map(([name, metadata]) => (
        <div
          key={name}
          className={`p-4 rounded-lg border-2 transition-all cursor-pointer ${
            selectedIcon === name
              ? 'border-gold bg-gold bg-opacity-10'
              : 'border-transparent hover:border-gray-300 dark:hover:border-gray-600'
          }`}
          onClick={() => handleIconClick(name)}
          title={metadata.description}
        >
          <div className="flex flex-col items-center gap-2">
            <Icon name={name} size={iconSize} />
            <span className="text-xs text-center text-gray-600 dark:text-gray-400">
              {metadata.name}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Calculate hue rotation for color tinting
 */
function getHueRotation(color: string): number {
  const hueMap: Record<string, number> = {
    gold: 0,
    success: 120,
    error: 0,
    warning: 45,
    text: 0,
  };
  return hueMap[color] || 0;
}

/**
 * Preload icon images for better performance
 */
export function preloadIcons(iconPaths: string[]): void {
  if (typeof window === 'undefined') return;

  iconPaths.forEach(path => {
    const img = new Image();
    img.src = path;
  });
}

/**
 * Preload all icons
 */
export function preloadAllIcons(): void {
  const allPaths = Object.values(ICONS).flatMap(category =>
    Object.values(category).filter(v => typeof v === 'string')
  );
  preloadIcons(allPaths as string[]);
}

// ============================================================================
// EXPORTS
// ============================================================================

export default Icon;
export { Icon, IconButton, StatusIndicator, IconGrid };
