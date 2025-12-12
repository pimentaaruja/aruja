# GoldSignal Pro - Animation Assets

Premium animated components and particle effects for the GoldSignal Pro trading platform.

## Available Animations

### Loading Spinners

#### spinner-loading.svg
- **Type**: CSS-animated SVG
- **Duration**: 2 seconds per rotation
- **Colors**: Gold gradient (#FFD700 → transparent)
- **Use Case**: Data loading, chart updates, background tasks
- **Features**:
  - Smooth rotation animation
  - Gradient fade for professional look
  - Optimized performance (GPU-accelerated)

**CSS Integration**:
```css
.spinner {
  animation: spin 2s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
```

**React Usage**:
```tsx
import { Icon } from '@/assets';
import { ANIMATIONS } from '@/assets/IconResources';

<Icon 
  src={ANIMATIONS.SPINNER_LOADING} 
  size="md" 
  animated={true}
/>
```

### Particle Effects

#### confetti-sprites.png
- **Type**: Sprite sheet for particle animations
- **Dimensions**: 512x512 px (16x16 grid of particles)
- **Colors**: Gold, silver, and transparent variants
- **Use Case**: Success celebrations, TP hit events, milestone achievements

**Sprite Sheet Layout**:
```
┌─────────────────────────────┐
│ Confetti particles (16x16)  │
│ - Gold circular particles   │
│ - Silver square particles   │
│ - Gradient fade effect      │
│ - Semi-transparent variants │
└─────────────────────────────┘
```

**Usage Example**:
```typescript
// Trigger confetti on TP hit
import { playConfetti } from '@/components/effects/ConfettiEffect';

const onTakeProfitHit = () => {
  playConfetti({
    duration: 2000,
    particleCount: 50,
    spread: 360,
    colors: ['#FFD700', '#FFA500'],
  });
};
```

## Animation Integration

### CSS Animations

#### Spin/Rotate
```css
@keyframes spin {
  to { transform: rotate(360deg); }
}

.animate-spin {
  animation: spin 2s linear infinite;
}
```

#### Pulse
```css
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
```

#### Bounce
```css
@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-25%); }
}

.animate-bounce {
  animation: bounce 1s infinite;
}
```

#### Fade In
```css
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.animate-fadeIn {
  animation: fadeIn 0.3s ease-in-out;
}
```

#### Slide In
```css
@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-slideInUp {
  animation: slideInUp 0.3s ease-out;
}
```

### Performance Optimization

All animations use:
- **GPU Acceleration**: `transform` and `opacity` changes (no `top`, `left`)
- **Will-change**: Hints for browser optimization
- **Reduced Motion**: Respects user's `prefers-reduced-motion`

```css
/* Accessibility: Respect user preferences */
@media (prefers-reduced-motion: reduce) {
  .animate-spin,
  .animate-pulse,
  .animate-bounce {
    animation: none;
  }
}

/* GPU acceleration hints */
.animate-spin {
  will-change: transform;
  transform: translateZ(0);
}
```

## React Hooks for Animations

### useAnimation Hook
```typescript
import { useAnimation } from '@/hooks/useAnimation';

function MyComponent() {
  const { animate, stop, reset } = useAnimation({
    duration: 1000,
    easing: 'ease-in-out',
    onComplete: () => console.log('Done!'),
  });

  return (
    <div>
      <button onClick={() => animate()}>Start</button>
      <button onClick={() => stop()}>Stop</button>
      <button onClick={() => reset()}>Reset</button>
    </div>
  );
}
```

### useSpinner Hook
```typescript
import { useSpinner } from '@/hooks/useSpinner';

function LoadingScreen() {
  const { isVisible, hide } = useSpinner();

  useEffect(() => {
    setTimeout(() => hide(), 3000);
  }, []);

  return isVisible ? <Spinner /> : null;
}
```

### useConfetti Hook
```typescript
import { useConfetti } from '@/hooks/useConfetti';

function SuccessModal() {
  const { triggerConfetti } = useConfetti();

  return (
    <button onClick={() => triggerConfetti()}>
      Celebrate!
    </button>
  );
}
```

## Animation Components

### LoadingSpinner Component
```tsx
import { LoadingSpinner } from '@/components/animations/LoadingSpinner';

<LoadingSpinner 
  size="md" 
  color="gold"
  message="Loading trades..."
/>
```

### ConfettiEffect Component
```tsx
import { ConfettiEffect } from '@/components/effects/ConfettiEffect';

<ConfettiEffect
  trigger={shouldCelebrate}
  duration={2000}
  particleCount={50}
  colors={['#FFD700', '#FFA500']}
/>
```

### Transition Component
```tsx
import { Transition } from '@/components/animations/Transition';

<Transition in={isOpen} type="slideUp" duration={300}>
  <Modal>Content</Modal>
</Transition>
```

## Motion Design Principles

### Timing
- **Fast**: 100-150ms (micro-interactions, state changes)
- **Normal**: 300-400ms (page transitions, animations)
- **Slow**: 500-800ms (complex animations, emphasis)
- **Never**: > 1000ms (feels sluggish)

### Easing Functions
```css
/* Natural easing for most interactions */
ease-out: cubic-bezier(0.0, 0.0, 0.2, 1);

/* Spring-like easing for playful interactions */
ease-in-out: cubic-bezier(0.4, 0.0, 0.2, 1);

/* Snappy easing for quick feedback */
ease-in: cubic-bezier(0.4, 0.0, 1, 1);
```

### Accessibility

Always respect user motion preferences:
```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

## Sprite Sheet Reference

### confetti-sprites.png Structure

```
+---+---+---+---+
| 1 | 2 | 3 | 4 |  Row 1: Small particles
+---+---+---+---+
| 5 | 6 | 7 | 8 |  Row 2: Medium particles
+---+---+---+---+
| 9 |10 |11 |12 |  Row 3: Large particles
+---+---+---+---+
|13 |14 |15 |16 |  Row 4: Gradient particles
+---+---+---+---+

Particle Type Mapping:
- Particles 1-4:   Gold circular (small)
- Particles 5-8:   Gold circular (medium)
- Particles 9-12:  Gold circular (large)
- Particles 13-16: Gradient fade variants
```

**CSS Sprite Animation Example**:
```css
.confetti-particle {
  background-image: url('/assets/animations/confetti-sprites.png');
  background-size: 512px 512px;
  animation: float 2s ease-out forwards;
}

@keyframes float {
  0% {
    opacity: 1;
    transform: translateY(0) rotate(0deg);
  }
  100% {
    opacity: 0;
    transform: translateY(-100px) rotate(360deg);
  }
}
```

## Creating Custom Animations

### Adding New SVG Animations
1. Create SVG in design tool (Figma, Illustrator, etc)
2. Add `<style>` block with `@keyframes`
3. Apply animation to elements via `class`
4. Export as SVG
5. Add path to `ANIMATIONS` in IconResources.ts

### Adding New Sprite Sheets
1. Create sprite sheet image (typically 512x512 or larger)
2. Organize particles in grid layout
3. Optimize PNG with pngquant
4. Add to `/assets/animations/`
5. Document layout and usage

## Performance Guidelines

### Optimization Tips
1. **Use CSS animations** instead of JavaScript when possible
2. **Limit particle count** to 50-100 for smooth performance
3. **Use `will-change`** for GPU acceleration
4. **Debounce rapid triggers** to prevent animation queues
5. **Clean up animations** when components unmount

### Monitoring Performance
```typescript
// Check animation FPS
const startTime = performance.now();
requestAnimationFrame(function measure() {
  const elapsed = performance.now() - startTime;
  const fps = Math.round(1000 / elapsed);
  console.log(`Animation FPS: ${fps}`);
});
```

## Browser Support

| Browser | Support | Notes |
|---------|---------|-------|
| Chrome | ✓ Full | All CSS animations supported |
| Firefox | ✓ Full | All CSS animations supported |
| Safari | ✓ Full | All CSS animations supported |
| Edge | ✓ Full | All CSS animations supported |
| IE 11 | ⚠ Partial | Basic animations only |

## Troubleshooting

### Animation Jank/Stuttering
1. Check for CPU-intensive operations during animation
2. Reduce particle count or complexity
3. Use Chrome DevTools Performance tab to identify bottlenecks
4. Enable GPU acceleration with `transform3d` or `will-change`

### Animation Not Playing
1. Verify animation is applied to correct element
2. Check CSS file is loaded
3. Use browser DevTools to inspect computed styles
4. Test in different browser

### Confetti Not Appearing
1. Check sprite sheet is loading (Network tab in DevTools)
2. Verify sprite sheet coordinates are correct
3. Check z-index doesn't hide confetti behind other elements
4. Ensure particles have sufficient opacity

## Future Enhancements

- [ ] WebGL-based particle system for high-performance effects
- [ ] Custom animation builder tool
- [ ] Animation library with 50+ presets
- [ ] Advanced physics simulation (gravity, wind, etc)
- [ ] Interactive animation preview panel

## Version History

### v1.0 (Initial Release)
- Created spinner loading animation
- Implemented confetti sprite sheet
- Added CSS animation utilities
- Documented motion design principles

---

**Last Updated**: December 2024
**Version**: 1.0
**Status**: Production Ready
**Performance**: 60 FPS on modern hardware
