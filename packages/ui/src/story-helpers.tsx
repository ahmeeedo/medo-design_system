import type { CSSProperties, ReactNode } from 'react';
import { expect, waitFor } from 'storybook/test';
import { virtual } from '@guidepup/virtual-screen-reader';

/** Layout helpers for stories only. */
export const row: CSSProperties = { display: 'flex', gap: 'var(--medo-layout-gap-inline)', alignItems: 'center', flexWrap: 'wrap' };
export const stack: CSSProperties = { display: 'grid', gap: 'var(--medo-layout-gap-fields)', maxInlineSize: 'var(--medo-size-width-xl)' };

/** Small caption above an example (“md”, “collapsed · sm”). DM Sans – DM Mono is only for code. */
export const caption: CSSProperties = { font: 'var(--medo-typography-caption)', color: 'var(--medo-color-text-secondary)' };

/**
 * Several examples under each other, rule `group` apart. Give each a caption with Example. The theme comes from the
 * toolbar switch (Light / Dark).
 */
export function Examples({ children }: { children: ReactNode }) {
  return <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-group)' }}>{children}</div>;
}

/** One example with its caption: the caption sits with its example (rule `content`), not between two. */
export function Example({ label, children, style }: { label: ReactNode; children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-content)', ...style }}>
      <span style={caption}>{label}</span>
      {children}
    </div>
  );
}

/** The state attributes of the CSS contract (React Aria sets them; other frameworks set the same). */
export const STATE_ATTRIBUTES = {
  Default: {},
  Hover: { 'data-hovered': '' },
  Pressed: { 'data-pressed': '' },
  Focus: { 'data-focus-visible': '' },
} as const;

/**
 * Every state of a component as a picture: one row per state, the variants next to each other. Rendered as plain
 * HTML with the state attributes – the CSS works without React. Inert: keyboard and screen readers skip it, the
 * Playground is the one to try.
 */
export function StateGrid({ states }: { states: [label: string, content: ReactNode][] }) {
  return (
    <div inert>
      <Examples>
        {states.map(([label, content]) => (
          <Example key={label} label={label}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 'var(--medo-layout-gap-items)' }}>{content}</div>
          </Example>
        ))}
      </Examples>
    </div>
  );
}

/* ---------- Playground controls (rule: a control must change what you see) ---------- */

/**
 * Props without a visual effect (heading level, screen-reader text, ARIA): listed in the
 * props table in their own group, but without a control.
 */
export const semantic = { control: false, table: { category: 'Semantics (no visual change)' } } as const;

/**
 * Slot prop (media, icons, actions …) as a select with sample content.
 * Storybook maps the chosen key to the element. Put 'none' first.
 */
export const slot = (mapping: Record<string, unknown>) => ({ control: 'select', options: Object.keys(mapping), mapping }) as const;

/* ---------- Sample media (inline SVG, no network) ---------- */

// lint-tokens-disable: colors of the sample image itself, not of the UI.
const scenes = [
  { sky: '#4d7387', hill: '#2c4450', sun: '#f3e3b0' },
  { sky: '#3b4f5c', hill: '#24343c', sun: '#d9c38e' },
  { sky: '#6f8f9c', hill: '#3d5560', sun: '#fbe7c0' },
];
// lint-tokens-enable

/** A landscape “photo” as data URI (sample image). `tiny` gives a ≈ 20 px blur-up preview. */
export function samplePhoto(variant = 0, { width = 1600, height = 900, tiny = false } = {}) {
  const { sky, hill, sun } = scenes[variant % scenes.length];
  const w = tiny ? 20 : width;
  const h = tiny ? Math.round((20 * height) / width) : height;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky}"/><stop offset="1" stop-color="#0f1a1f"/></linearGradient><radialGradient id="s"><stop offset="0" stop-color="${sun}" stop-opacity=".55"/><stop offset="1" stop-color="${sun}" stop-opacity="0"/></radialGradient></defs><rect width="160" height="90" fill="url(#g)"/><circle cx="112" cy="38" r="26" fill="url(#s)"/><circle cx="112" cy="38" r="8" fill="${sun}"/><path d="M0 58 L30 50 L52 55 L80 46 L110 54 L160 50 V90 H0Z" fill="${hill}"/><path d="M0 72 L44 64 L90 70 L160 63 V90 H0Z" fill="#0b1316"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/** A “screenshot” (UI with text lines) – shows why screenshots use fit contain. */
export function sampleScreenshot() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 120 120"><rect width="120" height="120" rx="4" fill="#ffffff"/><rect width="120" height="14" fill="#e9eef3"/><circle cx="8" cy="7" r="2.5" fill="#d96b6b"/><circle cx="15" cy="7" r="2.5" fill="#e7c06a"/><circle cx="22" cy="7" r="2.5" fill="#6bbf8a"/><rect x="10" y="24" width="60" height="6" rx="2" fill="#1d2b33"/><rect x="10" y="36" width="100" height="4" rx="2" fill="#9aa7b2"/><rect x="10" y="44" width="92" height="4" rx="2" fill="#9aa7b2"/><rect x="10" y="58" width="46" height="40" rx="3" fill="#0f5b4f"/><rect x="62" y="58" width="48" height="40" rx="3" fill="#e9eef3"/><rect x="10" y="106" width="100" height="6" rx="3" fill="#0f5b4f"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/* ---------- Interaction tests ---------- */

/**
 * A story with a play function that checks the core behavior. Runs in Vitest (npm test, CI) and shows its steps in
 * the Interactions panel; it is not part of the docs page.
 */
export const interactionTest: { name: string; tags: string[] } = { name: 'Interaction test', tags: ['!autodocs'] };

/** React Aria's announcer of a pending state stays in the page for a few seconds after its button is gone, without a name. */
export const afterPending = { a11y: { config: { rules: [{ id: 'role-img-alt', enabled: false }] } } };

/** What the test setup of the Storybook app gives to play functions (.storybook/test.setup.ts). In Storybook itself it is missing. */
export interface TestTools {
  resize: (width: number, height: number) => Promise<void>;
  /** Missing in the engines that cannot imitate the high contrast mode. */
  forcedColors?: (on: boolean) => Promise<void>;
  /** A picture of the element as a data URI. */
  picture: (el: Element) => Promise<string>;
}

const testTools = () => (globalThis as { __medoTest?: TestTools }).__medoTest;

/**
 * Changes the size of the browser window during a test (Vitest only; in Storybook nothing happens – resize the
 * window by hand there). Resolves after the browser has laid out the new size.
 */
export async function resizeViewport(width: number, height = 900) {
  const test = testTools();
  if (!test) return false;
  await test.resize(width, height);
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  return true;
}

/** Runs the checks in the high contrast mode of the system (forced colors). Does nothing where the mode cannot be imitated. */
export async function withForcedColors(check: () => Promise<void>) {
  const forcedColors = testTools()?.forcedColors;
  if (!forcedColors) return;
  await forcedColors(true);
  try {
    await check();
  } finally {
    await forcedColors(false);
  }
}

/** Every part of an element that has an outline as wide as a focus ring, by its class. One place with the focus has one ring. */
export function focusOutlines(root: Element) {
  return [root, ...root.querySelectorAll('*')].flatMap((el) =>
    [undefined, '::after'].flatMap((part) => {
      const style = getComputedStyle(el, part);
      const shown = (!part || style.content !== 'none') && style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 2;
      return shown ? [`${el.getAttribute('class')}${part ?? ''}`] : [];
    }),
  );
}

/**
 * How many pixels of an element have this color, counted in a picture of it. For what the styles do not tell: a focus
 * ring can be set and still lie under something else. Returns undefined in Storybook itself, where no picture can be taken.
 */
export async function pixelsInColor(el: Element, color: string) {
  const test = testTools();
  if (!test) return undefined;
  const image = new Image();
  image.src = await test.picture(el);
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  const context = canvas.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D;
  // One pixel in the color itself first, so every way to write a color works.
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  const wanted = context.getImageData(0, 0, 1, 1).data;
  context.clearRect(0, 0, 1, 1);
  context.drawImage(image, 0, 0);
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  let count = 0;
  for (let i = 0; i < data.length; i += 4) {
    if ([0, 1, 2].every((channel) => Math.abs(data[i + channel] - wanted[channel]) < 8)) count += 1;
  }
  return count;
}

/** True when the focus ring of an element can be seen all around it, not only in its styles. True in Storybook itself. */
export async function showsFocusRing(el: Element) {
  const count = await pixelsInColor(el, tokenColor('--medo-color-focus-ring'));
  const { width, height } = el.getBoundingClientRect();
  // The ring is 2 px wide. Its corners are round, so it may have a little less than twice the way around.
  return count === undefined || count > 1.5 * 2 * (width + height);
}

/**
 * Opens the on-screen keyboard of a phone as the browser reports it: the visual viewport gets shorter, the page keeps its
 * size. Returns a function that closes it again.
 */
export function openScreenKeyboard(height: number) {
  const viewport = window.visualViewport as VisualViewport;
  Object.defineProperty(viewport, 'height', { configurable: true, get: () => window.innerHeight - height });
  viewport.dispatchEvent(new Event('resize'));
  return () => {
    Reflect.deleteProperty(viewport, 'height');
    viewport.dispatchEvent(new Event('resize'));
  };
}

/**
 * True when a press in the middle of the element reaches it. The clicks of a play function go straight to the element,
 * so they also work on one that lies under something else, where a real click is lost.
 */
export function isOnTop(el: Element) {
  const { left, top, width, height } = el.getBoundingClientRect();
  const hit = document.elementFromPoint(left + width / 2, top + height / 2);
  return !!hit && (el === hit || el.contains(hit) || hit.contains(el));
}

/** True when the page scrolls sideways – content wider than the window. */
export const overflowsHorizontally = () => document.documentElement.scrollWidth > document.documentElement.clientWidth;

/**
 * Waits until no overlay is still animating in (React Aria sets data-entering). Press keys or click in a dialog, sheet or
 * popover only after that: WebKit on a busy runner dropped an Esc or a click sent during the opening animation.
 */
export const overlaysSettled = () => waitFor(() => expect(document.querySelector('[data-entering]')).toBeNull());

/** Waits until the CSS transitions of an element have ended, so getComputedStyle returns the end state. */
export const transitionsEnded = (el: Element) => Promise.allSettled(el.getAnimations().map((a) => a.finished));

/** A color token as getComputedStyle reports colors, to compare with a border or background (`--medo-color-…`). */
export const tokenColor = (token: string, root: Element = document.body) => computedColor(`var(${token})`, root);

/** The same for a color of the high contrast mode, such as Highlight or CanvasText. */
export const systemColor = (name: string, root: Element = document.body) => computedColor(name, root);

function computedColor(value: string, root: Element) {
  const probe = document.createElement('span');
  probe.style.color = value;
  // The high contrast mode would replace every color with the one of text.
  probe.style.forcedColorAdjust = 'none';
  root.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
}

/** The contrast of a color on a surface. A color with transparency counts as it looks on the surface. */
export function contrastOn(color: string, surface: string) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D;
  const luminance = (...layers: string[]) => {
    for (const layer of layers) {
      context.fillStyle = layer;
      context.fillRect(0, 0, 1, 1);
    }
    const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].map((value) => (value <= 10 ? value / 3294.6 : ((value / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [dark, light] = [luminance(surface), luminance(surface, color)].sort((a, b) => a - b);
  return (light + 0.05) / (dark + 0.05);
}

/* ---------- Screen reader (automated) ---------- */

/**
 * What a screen reader says when it reads `root` from top to bottom: one phrase per element with role, name, state
 * and description – computed by the Virtual Screen Reader from the W3C mappings (accname, html-aam, core-aam).
 * The automated screen reader test of simple components (design.med-o.de, Screen reader testing) compares it with the
 * expected phrases. Real screen readers word it their own way; the meaning is the same.
 */
export async function spokenPhrases(root: HTMLElement) {
  await virtual.start({ container: root });
  try {
    // Inside a container the reader wraps around at the end: stop when it is back at the first phrase.
    const first = await virtual.lastSpokenPhrase();
    for (let i = 0; i < 300; i++) {
      await virtual.next();
      const log = await virtual.spokenPhraseLog();
      if (log.length > 1 && log.at(-1) === first) break;
    }
    const log = (await virtual.spokenPhraseLog()).slice(0, -1);
    // The text of a label or an element is read with it (“checkbox, SMS, not checked”), not again on its own (“SMS”).
    // An element phrase starts with its role in lower case (“textbox, …”, “end of group, …”).
    const element = (p: string) => /^[a-z][a-z ]*, /.test(p);
    const near = (i: number) => [...log.slice(Math.max(0, i - 3), i), log[i + 1] ?? ''];
    return log.filter((phrase, i) => element(phrase) || !near(i).some((p) => element(p) && p.includes(phrase)));
  } finally {
    await virtual.stop();
  }
}
