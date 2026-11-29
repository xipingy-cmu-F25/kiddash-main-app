/** Keyboard taller than this (CSS px) counts as “open”; smaller changes are browser chrome. */
const KEYBOARD_MIN = 120;

const isTextField = (el: Element | null) =>
  el instanceof HTMLInputElement ||
  el instanceof HTMLTextAreaElement ||
  el?.getAttribute('contenteditable') === 'true';

/**
 * The page itself never scrolls (Xiping, M2 review). global.css locks <html>/<body> to the
 * screen; this keeps it that way on phones, where the keyboard and focus can still move things:
 *
 * - `--kd-app-height` / `--kd-app-top` on <html>: the visible viewport's height and offset, so
 *   the app is exactly the space above the keyboard (iOS Safari doesn't resize the layout
 *   viewport for the keyboard; Android does with `interactive-widget=resizes-content`).
 * - If the browser scrolls the document anyway (iOS does when an input gets focus), scroll it
 *   straight back to the top.
 * - `data-keyboard` on <html> while a text field has the keyboard; the bottom nav hides then.
 *
 * Call once at startup. Returns a cleanup function (for tests). No-op without visualViewport.
 */
export function lockViewport(): () => void {
  const root = document.documentElement;
  const resetScroll = () => {
    if (window.scrollY !== 0 || window.scrollX !== 0) window.scrollTo(0, 0);
  };
  window.addEventListener('scroll', resetScroll, { passive: true });

  const vv = window.visualViewport;
  if (!vv) return () => window.removeEventListener('scroll', resetScroll);

  let frame = 0;
  // Tallest viewport seen at this width. Android shrinks the whole window for the keyboard,
  // so compare with this rather than window.innerHeight.
  let full = { width: vv.width, height: vv.height };
  const update = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      resetScroll();
      if (vv.width !== full.width) full = { width: vv.width, height: vv.height };
      full.height = Math.max(full.height, vv.height, window.innerHeight);
      root.style.setProperty('--kd-app-height', `${vv.height}px`);
      root.style.setProperty('--kd-app-top', `${vv.offsetTop}px`);
      const keyboard =
        full.height - vv.height > KEYBOARD_MIN && isTextField(document.activeElement);
      root.toggleAttribute('data-keyboard', keyboard);
    });
  };
  update();
  vv.addEventListener('resize', update);
  vv.addEventListener('scroll', update);
  document.addEventListener('focusin', update);
  document.addEventListener('focusout', update);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('scroll', resetScroll);
    vv.removeEventListener('resize', update);
    vv.removeEventListener('scroll', update);
    document.removeEventListener('focusin', update);
    document.removeEventListener('focusout', update);
    root.style.removeProperty('--kd-app-height');
    root.style.removeProperty('--kd-app-top');
    root.removeAttribute('data-keyboard');
  };
}
