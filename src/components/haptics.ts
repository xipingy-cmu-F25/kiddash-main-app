const PATTERNS = {
  /** A code was read, or a pickup was recorded. */
  success: 40,
  /** Something needs a second look (mismatch, unusable code). */
  warning: [60, 80, 60],
};

/**
 * A short buzz where the phone supports it (Android browsers; iOS Safari has no vibration API,
 * so it does nothing there). Never the only signal: the screen always says the same thing.
 */
export function haptic(kind: keyof typeof PATTERNS) {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(PATTERNS[kind]);
    }
  } catch {
    // Vibration is a nicety; a browser that refuses it changes nothing.
  }
}
