/**
 * Screen theme override.
 *
 * Loads one shared stylesheet (public/demo-theme.css) into every captured HTML
 * screen while it plays, so the look of the captured app (fonts, colors, etc.)
 * can be changed without recapturing any demo. The stored captures are never
 * modified; delete or empty demo-theme.css to return to the original look.
 *
 * The stylesheet is appended as the LAST element of the screen's <head> (and of
 * any nested iframes) so it wins the cascade over the captured page's own CSS.
 * Annotations live in Fable's own wrapper and are styled by Global Style, not
 * by this file.
 */

export const SCREEN_THEME_LINK_ID = 'zrex-screen-theme';

export function getScreenThemeHref(): string {
  const base = process.env.REACT_APP_CLIENT_ENDPOINT || window.location.origin;
  return `${base.replace(/\/+$/, '')}/demo-theme.css`;
}

export function applyScreenTheme(doc: Document | null | undefined): void {
  if (!doc) return;
  const head = doc.head || doc.getElementsByTagName('head')[0];
  if (!head) return;

  let link = doc.getElementById(SCREEN_THEME_LINK_ID) as HTMLLinkElement | null;
  if (!link) {
    link = doc.createElement('link');
    link.id = SCREEN_THEME_LINK_ID;
    link.rel = 'stylesheet';
    link.type = 'text/css';
    link.href = getScreenThemeHref();
  }

  // Keep it last in <head> so it overrides the captured styles, including
  // after Fable swaps or diffs the DOM between screens.
  if (link.parentNode !== head || head.lastElementChild !== link) {
    head.appendChild(link);
  }
}

const THEME_LOAD_TIMEOUT_MS = 4000;

/**
 * Adds the theme and resolves once the stylesheet and the fonts it pulls in
 * have loaded (or after a short timeout). The player awaits this before it
 * reveals the screen and places the annotation, so annotations are positioned
 * against the restyled layout, not the original one.
 */
export function loadScreenTheme(doc: Document | null | undefined): Promise<void> {
  if (!doc) return Promise.resolve();
  applyScreenTheme(doc);
  const link = doc.getElementById(SCREEN_THEME_LINK_ID) as HTMLLinkElement | null;
  if (!link) return Promise.resolve();

  const sheetLoaded = link.sheet
    ? Promise.resolve()
    : new Promise<void>((resolve) => {
      link.addEventListener('load', () => resolve(), { once: true });
      link.addEventListener('error', () => resolve(), { once: true });
    });

  const settled = sheetLoaded.then(() => {
    const fonts = (doc as Document & { fonts?: FontFaceSet }).fonts;
    return fonts ? fonts.ready.then(() => undefined) : undefined;
  });

  const timeout = new Promise<void>((resolve) => { setTimeout(resolve, THEME_LOAD_TIMEOUT_MS); });
  return Promise.race([settled, timeout]).catch(() => undefined);
}

export function applyScreenThemeToFrames(doc: Document | null | undefined, frames: HTMLIFrameElement[]): void {
  applyScreenTheme(doc);
  for (const frame of frames) {
    try {
      applyScreenTheme(frame.contentDocument);
    } catch (e) {
      // cross-origin nested frame; nothing to style
    }
  }
}
