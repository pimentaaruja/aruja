# GoldSignal Pro - Sound Effects

Professional audio assets for trading notifications and UI feedback.

## Available Sounds

### Trading Events
- **tp-hit.wav** (2-3 seconds)
  - Plays when a Take Profit target is hit
  - Positive, celebratory tone
  - Frequency: 800Hz + harmonic overtones
  - Volume level: NORMAL (0.7)

- **sl-hit.wav** (2-3 seconds)
  - Plays when a Stop Loss is triggered
  - Alert, cautionary tone
  - Frequency: 600Hz + warning tones
  - Volume level: NORMAL (0.7)

### Notifications
- **alert.wav** (1-2 seconds)
  - Generic alert/warning notification
  - Attention-grabbing but not harsh
  - Frequency: 700Hz + 1050Hz
  - Volume level: NORMAL (0.7)

- **signal.wav** (1.5 seconds)
  - New signal or trade opportunity detected
  - Positive, professional tone
  - Frequency: 900Hz + 1200Hz
  - Volume level: NORMAL (0.7)

- **success-chime.wav** (1-2 seconds)
  - Positive confirmation (trade closed, updated, etc)
  - Uplifting, success-oriented tone
  - Frequency: 523Hz + 659Hz + 784Hz (C major chord)
  - Volume level: NORMAL (0.7)

- **error-beep.wav** (0.5 seconds)
  - Error or connection issue
  - Subtle but clear alert
  - Frequency: 400Hz
  - Volume level: QUIET (0.3)

## Audio Specifications

### Format Specifications
- **Format**: WAV (lossless) or MP3 (compressed)
- **Sample Rate**: 44.1 kHz or 48 kHz
- **Bit Depth**: 16-bit
- **Channels**: Mono (single channel)
- **Compression**: MP3 @ 128-192 kbps (if compressed)

### Recommended Codec Settings
```
Codec:      PCM WAV
Sample Rate: 44.1 kHz
Bit Depth:   16-bit
Channels:    Mono
Duration:    < 3 seconds per file
Max Size:    < 50 KB per file
```

## Audio Design Principles

1. **Clarity**: All sounds are clear and distinct, even at reduced volume
2. **Brevity**: Each sound is under 3 seconds to avoid user annoyance
3. **Professional**: Sounds are suitable for a professional trading platform
4. **Accessibility**: All sounds are high-contrast in frequency to ensure they're heard
5. **Culturally Neutral**: No language-specific or culturally offensive sounds

## Integration with Sound Manager

### Basic Playback
```typescript
import { playSound, SOUNDS } from '@/assets';

// Play take profit hit sound
playSound('tp-hit');

// Play with custom volume
playSound('alert', { volume: 0.5 });
```

### Advanced Features
```typescript
import { getSoundManager } from '@/assets/SoundManager';

const soundManager = getSoundManager();

// Preload for instant playback
await soundManager.preload('signal');

// Play with callback
soundManager.play('success-chime', {
  onEnd: () => console.log('Sound finished'),
});

// Set volume before playing
soundManager.setVolume(0.6);
soundManager.play('tp-hit');

// Control playback
soundManager.pause();
soundManager.resume();
soundManager.stop();
```

### Volume Control
```typescript
import { setSoundVolume, SOUND_VOLUMES } from '@/assets/SoundManager';

// Using presets
setSoundVolume('QUIET');      // 0.3
setSoundVolume('NORMAL');     // 0.7
setSoundVolume('LOUD');       // 1.0

// Using custom values (0-1)
setSoundVolume(0.5);

// Mute/Unmute
soundManager.mute();
soundManager.unmute();
```

## User Preference Storage

The Sound Manager automatically saves user preferences:

```typescript
// Mute preference is stored in localStorage
localStorage.getItem('goldsignal-audio-muted')

// User volume preference
localStorage.getItem('goldsignal-audio-volume')
```

## Accessibility Considerations

1. **Always Provide Visual Feedback**
   - Don't rely on sound alone for critical information
   - Combine with visual notifications (toast, icon color, etc)

2. **Respect User Preferences**
   - Always check if audio is enabled before playing
   - Provide easy mute/unmute controls in settings

3. **Default to Muted**
   - Some users may have hearing impairments
   - Only play sound with explicit user interaction or permission

4. **Avoid Autoplaying**
   - Don't play sounds on page load
   - Only play in response to user actions or alerts

## Performance Optimization

### Preloading Sounds
```typescript
// Preload a single sound
await preloadSound('tp-hit');

// Preload all sounds at startup
await preloadAllSounds();
```

### Memory Management
```typescript
// Clear preloaded sounds to free memory
soundManager.clearPreloaded();

// Dispose of manager when done
soundManager.dispose();
```

## Browser Compatibility

| Browser | Support | Notes |
|---------|---------|-------|
| Chrome | ✓ Full | All features supported |
| Firefox | ✓ Full | All features supported |
| Safari | ✓ Full | All features supported |
| Edge | ✓ Full | All features supported |
| IE 11 | ✗ None | Web Audio API not supported |

## Legal/Licensing

All sound effects are:
- Proprietary to GoldSignal Pro
- Royalty-free for internal use
- Do not distribute outside of the application

## Creating Custom Sounds

To add custom sound effects:

1. **Create Audio File**
   - Use professional audio editing software (Audacity, Adobe Audition, etc)
   - Follow specifications above
   - Test for clarity and appropriate volume

2. **Register in IconResources.ts**
   ```typescript
   export const SOUNDS = {
     // ... existing sounds
     CUSTOM_SOUND: '/assets/sounds/custom-sound.wav',
   };
   ```

3. **Add Metadata**
   ```typescript
   soundManager.registerMetadata('custom-sound', {
     description: 'Description of when sound is played',
     duration: 2.5,
     category: 'notifications',
   });
   ```

4. **Test Playback**
   - Test across all supported browsers
   - Test at different volume levels
   - Verify file size and load time

## Troubleshooting

### Sound Not Playing
1. Check browser console for errors
2. Verify sound file path is correct
3. Ensure audio is not muted at OS level
4. Check browser autoplay policy (may require user gesture)
5. Test with different sound file

### Sound Quality Issues
1. Check file sample rate (should be 44.1 kHz)
2. Verify bit depth is 16-bit
3. Re-encode file if corrupted
4. Test in different browsers

### Volume Problems
1. Check global volume setting
2. Verify system volume is not muted
3. Adjust volume in settings
4. Test with different audio file

## Future Enhancements

- [ ] Support for spatial audio (3D positioning)
- [ ] Customizable sound packs
- [ ] Advanced audio visualization
- [ ] Volume normalization for consistent levels
- [ ] Audio context switching for different themes

---

**Last Updated**: December 2024
**Version**: 1.0
**Status**: Ready for Production
