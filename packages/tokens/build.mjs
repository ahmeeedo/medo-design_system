/**
 * Builds the design tokens with Style Dictionary.
 *
 * Input:  src/**.json (DTCG format, generated from figma/variables.json)
 * Output: dist/css/tokens.css        CSS custom properties (light, dark, layout breakpoints)
 *         dist/css/typography.css    Text style and text color classes (.medo-text-body-md, .medo-text-secondary …)
 *         dist/css/base.css          Page base: reset and body styles (copied from src/css/base.css)
 *         dist/tailwind/theme.css    Tailwind v4 theme that maps to the CSS variables
 *         dist/js/tokens.js (+ .d.ts) Resolved values for JavaScript (charts, canvas …)
 *         dist/docs/*.json           Flat token lists for the Storybook documentation
 *         dist/docs/contrast.json    Allowed text / background pairs with their contrast (from contrast-pairs.json),
 *                                    and the colors for data with their lowest contrast on a content surface
 *
 * The build fails when an allowed pair is below the minimum contrast in Light or Dark.
 */
import StyleDictionary from 'style-dictionary';
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const PREFIX = 'medo';
/** The backdrop gradients (defined with the theme blocks below), for the Tailwind theme. */
const GRADIENT_NAMES = ['aurora'];
const BASE = [
  'src/color/primitive.json',
  'src/color/alias.json',
  'src/dimension.json',
  'src/typography.json',
  'src/motion.json',
  'src/layer.json',
  'src/opacity.json',
  'src/effect.json',
];

// Breakpoints for the responsive "Layout" tokens (modes Mobile / Tablet / Desktop).
const dims = JSON.parse(readFileSync('src/dimension.json', 'utf8'));
const BP_TABLET = dims.breakpoint.sm.$value.value; // 640
const BP_DESKTOP = dims.breakpoint.lg.$value.value; // 1024
// Media queries are written in em (Tailwind: rem), so a larger font in the browser settings starts the layout for
// smaller screens earlier. The breakpoint tokens themselves stay in px, as in the design library.
const em = (px) => px / 16;

/* ------------------------------------------------------------------ */
/* Transforms                                                          */
/* ------------------------------------------------------------------ */

// Font sizes, line heights, spacing and component sizes in rem, so they
// follow the user's browser font size (accessibility). Radii, borders,
// breakpoints and shadows stay in px.
const REM_GROUPS = [['space'], ['size'], ['font', 'size'], ['font', 'line-height'], ['layout']];
StyleDictionary.registerTransform({
  name: 'medo/dimension/rem',
  type: 'value',
  filter: (t) =>
    (t.$type ?? t.type) === 'dimension' &&
    REM_GROUPS.some((g) => g.every((k, i) => t.path[i] === k)) &&
    typeof (t.$value ?? t.value) === 'object' &&
    (t.$value ?? t.value).unit === 'px',
  transform: (t) => {
    const { value } = t.$value ?? t.value;
    return value === 0 ? '0' : `${+(value / 16).toFixed(4)}rem`;
  },
});

// Typography with a font size that has no own token (11px, avatar sizes): rem as well.
StyleDictionary.registerTransform({
  name: 'medo/typography/rem',
  type: 'value',
  transitive: true,
  filter: (t) => (t.$type ?? t.type) === 'typography',
  transform: (t) => {
    const v = t.$value ?? t.value;
    const fs = v.fontSize;
    if (fs && typeof fs === 'object' && fs.unit === 'px') return { ...v, fontSize: `${+(fs.value / 16).toFixed(4)}rem` };
    return v;
  },
});

const TRANSFORMS = ['medo/dimension/rem', 'medo/typography/rem', ...StyleDictionary.hooks.transformGroups.css];

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const cssVar = (path) => `--${PREFIX}-${path.join('-')}`;
/** "{font.size.base}" → "var(--medo-font-size-base)" */
const refToVar = (v) =>
  typeof v === 'string' ? v.replace(/\{([^}]+)\}/g, (_, p) => `var(${cssVar(p.split('.'))})`) : v;
const dimToCss = (v) => (v && typeof v === 'object' && 'unit' in v ? `${v.value}${v.unit}` : v);
/** Font sizes without their own token (e.g. 11px, avatar sizes) also go to rem, like the font/size tokens. */
const fontSizeToCss = (v) =>
  v && typeof v === 'object' && v.unit === 'px' ? `${+(v.value / 16).toFixed(4)}rem` : dimToCss(v);
const value = (t) => t.$value ?? t.value;
const original = (t) => t.original.$value ?? t.original.value;
const tokenName = (t) => t.path.slice(t.path[0] === 'color' ? 1 : 0).join('/');

/* ------------------------------------------------------------------ */
/* Formats                                                             */
/* ------------------------------------------------------------------ */

// Only the declarations, the selectors are added when the files are assembled.
StyleDictionary.registerFormat({
  name: 'medo/css/declarations',
  format: ({ dictionary }) =>
    dictionary.allTokens
      .map((t) => {
        const o = original(t);
        const type = t.$type ?? t.type;
        let v;
        if (type === 'shadow') {
          // Keep color references so shadows follow the theme.
          v = (Array.isArray(o) ? o : [o])
            .map((s) =>
              [s.inset ? 'inset' : null, dimToCss(s.offsetX), dimToCss(s.offsetY), dimToCss(s.blur), dimToCss(s.spread), refToVar(s.color)]
                .filter(Boolean)
                .join(' '),
            )
            .join(', ');
        } else if (type === 'typography') {
          v = `${refToVar(o.fontWeight)} ${refToVar(fontSizeToCss(o.fontSize))}/${o.lineHeight} ${refToVar(o.fontFamily)}`;
        } else if (typeof o === 'string' && /\{[^}]+\}/.test(o)) {
          v = refToVar(o);
        } else {
          v = value(t);
        }
        return `  ${cssVar(t.path)}: ${v};`;
      })
      .join('\n'),
});

StyleDictionary.registerFormat({
  name: 'medo/css/typography',
  format: ({ dictionary }) => {
    const rules = dictionary.allTokens
      .filter((t) => (t.$type ?? t.type) === 'typography')
      .map((t) => {
        const o = original(t);
        const transform = t.$extensions?.['com.medo']?.textTransform;
        const name = t.path.slice(1).join('-');
        return [
          `/* ${t.path.slice(1).join('/')} */`,
          `.${PREFIX}-text-${name} {`,
          `  font-family: ${refToVar(o.fontFamily)};`,
          `  font-size: ${refToVar(fontSizeToCss(o.fontSize))};`,
          `  font-weight: ${refToVar(o.fontWeight)};`,
          `  line-height: ${o.lineHeight};`,
          `  letter-spacing: ${refToVar(dimToCss(o.letterSpacing))};`,
          transform ? `  text-transform: ${transform};` : null,
          '}',
        ]
          .filter(Boolean)
          .join('\n');
      });
    // Text colors (#57): one class per text/* token, for text outside components – a caption, a category line.
    // Hover and pressed tones belong to components and get no class. The names must not clash with a text style.
    const styleNames = new Set(dictionary.allTokens.filter((t) => (t.$type ?? t.type) === 'typography').map((t) => t.path.slice(1).join('-')));
    const colors = dictionary.allTokens
      .filter((t) => t.path[0] === 'color' && t.path[1] === 'text' && t.filePath.includes('light.json'))
      .filter((t) => !/-(hover|pressed)$/.test(t.path.slice(2).join('-')))
      .map((t) => {
        const name = t.path.slice(2).join('-');
        if (styleNames.has(name)) throw new Error(`Text color class .${PREFIX}-text-${name} clashes with a text style.`);
        return `.${PREFIX}-text-${name} {\n  color: var(${cssVar(t.path)});\n}`;
      });
    return `/**\n * med.o Design System – text styles and text colors\n * Generated by the token build. Do not edit.\n * Combine a style and a color: class="medo-text-body-sm medo-text-secondary".\n */\n\n${rules.join('\n\n')}\n\n/* ---------- Text colors (follow Light and Dark) ---------- */\n\n${colors.join('\n\n')}\n`;
  },
});

StyleDictionary.registerFormat({
  name: 'medo/tailwind/theme',
  format: ({ dictionary }) => {
    const tokens = dictionary.allTokens;
    const by = (fn) => tokens.filter(fn);
    const line = (name, v) => `  --${name}: ${v};`;
    const out = [];

    out.push('  /* Colors: semantic tokens only, so the UI never bypasses the system. */');
    out.push(line('color-*', 'initial'));
    out.push(line('color-transparent', 'transparent'));
    out.push(line('color-current', 'currentColor'));
    for (const t of by((t) => t.path[0] === 'color' && t.filePath.includes('light.json')))
      out.push(line(`color-${t.path.slice(1).join('-')}`, `var(${cssVar(t.path)})`));

    out.push('', '  /* Spacing: 1 step = space/1 (4px). p-4 = space/4 = 16px, p-0.5 = space/0-5. */');
    out.push(line('spacing', `var(${cssVar(['space', '1'])})`));
    // Spacing rules by purpose: gap-items, space-y-fields, py-section … (values follow the layout mode).
    for (const t of by((t) => t.path[0] === 'layout' && t.path[1] === 'gap')) out.push(line(`spacing-${t.path[2]}`, `var(${cssVar(t.path)})`));

    out.push('', '  /* Radius */', line('radius-*', 'initial'));
    for (const t of by((t) => t.path[0] === 'radius')) out.push(line(`radius-${t.path[1]}`, `var(${cssVar(t.path)})`));

    out.push('', '  /* Shadows (elevation and focus ring) */', line('shadow-*', 'initial'), line('inset-shadow-*', 'initial'));
    for (const t of by((t) => t.path[0] === 'shadow')) out.push(line(`shadow-${t.path.slice(1).join('-')}`, `var(${cssVar(t.path)})`));

    out.push('', '  /* Backdrop gradients (bg-aurora) */');
    for (const name of GRADIENT_NAMES) out.push(line(`background-image-${name}`, `var(--${PREFIX}-gradient-${name})`));

    out.push('', '  /* Blur */', line('blur-*', 'initial'));
    for (const t of by((t) => t.path[0] === 'blur')) out.push(line(`blur-${t.path[1]}`, `var(${cssVar(t.path)})`));

    out.push('', '  /* Fonts */', line('font-*', 'initial'));
    for (const t of by((t) => t.path[0] === 'font' && t.path[1] === 'family')) out.push(line(`font-${t.path[2]}`, `var(${cssVar(t.path)})`));
    out.push(line('font-weight-*', 'initial'));
    for (const t of by((t) => t.path[0] === 'font' && t.path[1] === 'weight')) out.push(line(`font-weight-${t.path[2]}`, `var(${cssVar(t.path)})`));
    out.push(line('tracking-*', 'initial'));
    for (const t of by((t) => t.path[0] === 'font' && t.path[1] === 'tracking')) out.push(line(`tracking-${t.path[2]}`, `var(${cssVar(t.path)})`));

    out.push('', '  /* Text styles: text-body-md sets size, line height, weight and tracking. */', line('text-*', 'initial'));
    for (const t of by((t) => (t.$type ?? t.type) === 'typography')) {
      const o = original(t);
      const n = `text-${t.path.slice(1).join('-')}`;
      out.push(line(n, refToVar(fontSizeToCss(o.fontSize))));
      out.push(line(`${n}--line-height`, o.lineHeight));
      out.push(line(`${n}--font-weight`, refToVar(o.fontWeight)));
      out.push(line(`${n}--letter-spacing`, refToVar(dimToCss(o.letterSpacing))));
    }

    out.push('', '  /* Easing */', line('ease-*', 'initial'));
    for (const t of by((t) => t.path[0] === 'motion' && t.path[1] === 'easing')) out.push(line(`ease-${t.path[2]}`, `var(${cssVar(t.path)})`));
    // Springs as easings (ease-spring-smooth) – pair them with their settle time (duration-spring-smooth).
    for (const t of by((t) => t.path[0] === 'motion' && t.path[1] === 'spring' && !t.path[2].endsWith('-duration'))) out.push(line(`ease-spring-${t.path[2]}`, `var(${cssVar(t.path)})`));

    out.push('', '  /* Max widths (max-w-prose, max-w-xl …) */', line('container-*', 'initial'));
    for (const t of by((t) => t.path[0] === 'container')) out.push(line(`container-${t.path[1]}`, `var(${cssVar(t.path)})`));

    // Breakpoints must be literal values (media queries cannot read CSS variables).
    const bps = by((t) => t.path[0] === 'breakpoint').map((t) => line(`breakpoint-${t.path[1]}`, `${em(parseFloat(value(t)))}rem`));

    return `/**
 * med.o Design System – Tailwind CSS v4 theme
 * Generated by the token build. Do not edit.
 *
 * Usage (in your main CSS file):
 *   @import "tailwindcss";
 *   @import "@med-o/design-tokens/css/tokens.css";
 *   @import "@med-o/design-tokens/tailwind/theme.css";
 *
 * "inline" makes every utility point to the --${PREFIX}-* variables, so light and dark
 * switch automatically. You rarely need the dark: variant.
 */

@theme inline {
${out.join('\n')}
}

@theme {
  --breakpoint-*: initial;
${bps.join('\n')}
}

/* dark: follows the same rules as the tokens (data-theme first, then the system setting). */
@custom-variant dark {
  &:where([data-theme="dark"], [data-theme="dark"] *) {
    @slot;
  }
  @media (prefers-color-scheme: dark) {
    &:where(:root:not([data-theme="light"]) *, :root:not([data-theme="light"])):not(:where([data-theme="light"], [data-theme="light"] *)) {
      @slot;
    }
  }
}
`;
  },
});

StyleDictionary.registerFormat({
  name: 'medo/json/docs',
  format: ({ dictionary }) =>
    JSON.stringify(
      dictionary.allTokens.map((t) => {
        const o = original(t);
        return {
          name: tokenName(t),
          path: t.path,
          type: t.$type ?? t.type,
          cssVar: cssVar(t.path),
          value: typeof value(t) === 'object' ? JSON.stringify(value(t)) : value(t),
          ...(typeof o === 'string' && o.startsWith('{') ? { ref: o.slice(1, -1).split('.').slice(1).join('/') } : {}),
          ...(t.$description ? { description: t.$description } : {}),
        };
      }),
      null,
      2,
    ),
});

StyleDictionary.registerFormat({
  name: 'medo/js/module',
  format: ({ dictionary, options }) => {
    const obj = Object.fromEntries(
      dictionary.allTokens.map((t) => [t.path.join('-'), typeof value(t) === 'object' ? value(t) : value(t)]),
    );
    return `// Generated by the token build. Do not edit.\nexport const ${options.exportName} = ${JSON.stringify(obj, null, 2)};\n`;
  },
});

/* ------------------------------------------------------------------ */
/* Build                                                               */
/* ------------------------------------------------------------------ */

const tmp = 'dist/.tmp';
rmSync('dist', { recursive: true, force: true });

const build = async ({ include = [], source, files, filter }) => {
  const sd = new StyleDictionary({
    include,
    source,
    log: { verbosity: 'silent', warnings: 'disabled' },
    platforms: {
      main: {
        transforms: TRANSFORMS,
        buildPath: 'dist/',
        files: files.map((f) => ({ ...f, ...(filter ? { filter } : {}) })),
      },
    },
  });
  await sd.buildAllPlatforms();
};
const onlySource = (t) => t.isSource;

// 1. Light (+ everything that has no mode) and mobile layout
await build({
  source: [...BASE, 'src/color/light.json', 'src/layout/mobile.json'],
  files: [
    { destination: '.tmp/light.css', format: 'medo/css/declarations' },
    { destination: 'css/typography.css', format: 'medo/css/typography' },
    { destination: 'tailwind/theme.css', format: 'medo/tailwind/theme' },
    { destination: 'docs/tokens.light.json', format: 'medo/json/docs' },
    { destination: 'js/tokens.js', format: 'medo/js/module', options: { exportName: 'tokens' } },
  ],
});
// 2. Light semantic colors only (for [data-theme="light"] islands inside dark areas)
await build({ include: BASE, source: ['src/color/light.json'], filter: onlySource, files: [{ destination: '.tmp/light-colors.css', format: 'medo/css/declarations' }] });
// 3. Dark semantic colors
await build({
  include: BASE,
  source: ['src/color/dark.json'],
  filter: onlySource,
  files: [
    { destination: '.tmp/dark.css', format: 'medo/css/declarations' },
    { destination: 'docs/tokens.dark.json', format: 'medo/json/docs' },
    { destination: 'js/tokens.dark.js', format: 'medo/js/module', options: { exportName: 'darkColors' } },
  ],
});
// 4. Layout tokens for tablet and desktop
for (const mode of ['tablet', 'desktop']) {
  await build({ include: [...BASE, 'src/color/light.json'], source: [`src/layout/${mode}.json`], filter: onlySource, files: [{ destination: `.tmp/${mode}.css`, format: 'medo/css/declarations' }] });
}

const read = (f) => readFileSync(`${tmp}/${f}.css`, 'utf8');
// Shadows reference theme colors. Custom properties resolve where they are declared,
// so they are declared again in every theme block (needed for data-theme on any element).
const themed = read('light')
  .split('\n')
  .filter((l) => l.startsWith(`  --${PREFIX}-shadow-`))
  .join('\n');
// Backdrop gradients: a decorative wash behind a hero or a page head (the brand's "aurora"). Figma variables cannot
// hold a gradient, so these are defined here, from the palette steps; each theme gets its own strength, so they stay
// a tint on Light and a glow on Dark. Declared per theme block like the shadows.
const gradient = (steps) =>
  [
    `radial-gradient(60rem 40rem at 10% 6%, color-mix(in oklab, var(--${PREFIX}-color-primary-${steps.step}) ${steps.primary}%, transparent), transparent 70%)`,
    `radial-gradient(48rem 34rem at 86% 18%, color-mix(in oklab, var(--${PREFIX}-color-sky-${steps.step}) ${steps.sky}%, transparent), transparent 70%)`,
    `radial-gradient(44rem 30rem at 55% 96%, color-mix(in oklab, var(--${PREFIX}-color-violet-${steps.step}) ${steps.violet}%, transparent), transparent 70%)`,
    `radial-gradient(36rem 26rem at 32% 68%, color-mix(in oklab, var(--${PREFIX}-color-pink-${steps.step}) ${steps.pink}%, transparent), transparent 70%)`,
  ].join(',\n    ');
const GRADIENTS = {
  light: { aurora: gradient({ step: 400, primary: 34, sky: 24, violet: 18, pink: 10 }) },
  dark: { aurora: gradient({ step: 500, primary: 36, sky: 26, violet: 24, pink: 14 }) },
};
const gradients = (theme) =>
  Object.entries(GRADIENTS[theme])
    .map(([name, value]) => `  --${PREFIX}-gradient-${name}: ${value};`)
    .join('\n');
const darkBlock = `${read('dark')}\n${themed}\n${gradients('dark')}`;
const lightBlock = `${read('light-colors')}\n${themed}\n${gradients('light')}`;
// Higher contrast (prefers-contrast: more): steps of the same palette, no new colors.
// text/secondary and border/default get stronger on content surfaces; the contrast check below covers this mode too.
const v = (name) => `var(--${PREFIX}-color-${name})`;
const contrast = {
  any: { 'border-default': v('border-strong') },
  light: { 'text-secondary': v('neutral-700') },
  dark: { 'text-secondary': v('neutral-300') },
};
const decl = (map, indent) => Object.entries(map).map(([k, val]) => `${indent}--${PREFIX}-color-${k}: ${val};`).join('\n');
const contrastBlock = `/* Higher contrast: the system setting “Increase contrast” (prefers-contrast: more). */
@media screen and (prefers-contrast: more) {
  :root,
  [data-theme] {
${decl(contrast.any, '    ')}
  }
  :root,
  [data-theme="light"] {
${decl(contrast.light, '    ')}
  }
  [data-theme="dark"] {
${decl(contrast.dark, '    ')}
  }
  @media (prefers-color-scheme: dark) {
    /* Same specificity as the system dark block above, so both overrides are repeated here. */
    :root:not([data-theme="light"]) {
${decl({ ...contrast.any, ...contrast.dark }, '      ')}
    }
  }
}`;

const css = `/**
 * med.o Design System – design tokens
 * Generated by the token build. Do not edit.
 *
 * Theme: follows the system setting. Force a theme with data-theme="light" | "dark"
 * on <html> or on any element (the theme then applies to that subtree).
 * Contrast: “Increase contrast” in the system (prefers-contrast: more) strengthens secondary text and borders.
 */

:root {
  color-scheme: light;
${read('light')}
${gradients('light')}
}

[data-theme="light"] {
  color-scheme: light;
${lightBlock}
}

/* Dark is for screens. On paper everything uses the Light values: dark areas would print as pale text on white. */
@media screen {
  [data-theme="dark"] {
    color-scheme: dark;
${darkBlock.replaceAll('\n  ', '\n    ').replace(/^  /, '    ')}
  }
}

@media screen and (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    color-scheme: dark;
${darkBlock.replaceAll('\n  ', '\n    ').replace(/^  /, '    ')}
  }
}

${contrastBlock}

/* Layout: modes Mobile (default), Tablet (≥ ${BP_TABLET}px), Desktop (≥ ${BP_DESKTOP}px) */
@media (min-width: ${em(BP_TABLET)}em) {
  :root {
${read('tablet').replaceAll('\n  ', '\n    ').replace(/^  /, '    ')}
  }
}

@media (min-width: ${em(BP_DESKTOP)}em) {
  :root {
${read('desktop').replaceAll('\n  ', '\n    ').replace(/^  /, '    ')}
  }
}
`;
mkdirSync('dist/css', { recursive: true });
writeFileSync('dist/css/tokens.css', css);
copyFileSync('src/css/base.css', 'dist/css/base.css');

// Combine the JS modules and add type declarations.
const darkJs = readFileSync('dist/js/tokens.dark.js', 'utf8').replace('// Generated by the token build. Do not edit.\n', '');
writeFileSync('dist/js/tokens.js', readFileSync('dist/js/tokens.js', 'utf8') + '\n' + darkJs);
rmSync('dist/js/tokens.dark.js');
writeFileSync(
  'dist/js/tokens.d.ts',
  `// Generated by the token build. Do not edit.
/** Resolved token values (Light theme and all mode-independent tokens), keyed like the CSS variables without "--${PREFIX}-". */
export declare const tokens: Record<string, string | number | number[]>;
/** Resolved semantic colors of the Dark theme. */
export declare const darkColors: Record<string, string>;
`,
);
rmSync(tmp, { recursive: true, force: true });

/* ---------- Contrast: allowed text / background pairs ---------- */
// WCAG 2.2 relative luminance and contrast ratio. Colors with alpha (the media scrim) are laid over white – the worst case.
const rgba = (value) => {
  if (value.startsWith('#')) return [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16)).concat(1);
  const [r, g, b, a = 1] = value.match(/[\d.]+/g).map(Number);
  return [r, g, b, a];
};
const overWhite = ([r, g, b, a]) => [r, g, b].map((c) => c * a + 255 * (1 - a));
const luminance = (rgb) => {
  const [r, g, b] = rgb.map((c) => (c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [l1, l2] = [luminance(overWhite(rgba(a))), luminance(overWhite(rgba(b)))].sort((x, y) => y - x);
  return Math.round(((l1 + 0.05) / (l2 + 0.05)) * 100) / 100;
};
const pairsSource = JSON.parse(readFileSync('contrast-pairs.json', 'utf8'));
const base = Object.fromEntries(
  ['light', 'dark'].map((theme) => [
    theme,
    Object.fromEntries(JSON.parse(readFileSync(`dist/docs/tokens.${theme}.json`, 'utf8')).map((t) => [t.name, t.value])),
  ]),
);
// Higher contrast (prefers-contrast: more): the same overrides as the CSS above, so the check covers that mode too.
// "text-secondary" → "text/secondary"; a reference resolves to a semantic token of the theme or a palette step.
const slash = (name) => name.replace('-', '/');
const withMore = (theme) => {
  const values = { ...base[theme] };
  for (const [key, value] of Object.entries({ ...contrast.any, ...contrast[theme] })) {
    const ref = slash(value.match(new RegExp(`--${PREFIX}-color-([\\w-]+)`))[1]);
    values[slash(key)] = base[theme][ref] ?? base.light[ref];
  }
  return values;
};
const themes = { ...base, 'light-more': withMore('light'), 'dark-more': withMore('dark') };
const failures = [];
const groups = pairsSource.groups.map(({ name, use, surfaces, texts }) => ({
  name,
  use,
  pairs: surfaces.flatMap((surface) => {
    const status = surface.match(/^feedback\/(\w+)\//)?.[1];
    return texts.map((t) => {
      const text = t.replace('{status}', status);
      const contrast = Object.fromEntries(
        Object.entries(themes).map(([theme, values]) => {
          if (!values[surface] || !values[text]) throw new Error(`contrast-pairs.json: unknown token ${values[surface] ? text : surface}`);
          const value = ratio(values[text], values[surface]);
          if (value < pairsSource.min) failures.push(`${text} on ${surface} (${theme}): ${value} : 1`);
          return [theme, value];
        }),
      );
      return { surface, text, contrast };
    });
  }),
}));
// The higher-contrast promise on content surfaces, for the Theming page – computed, never typed by hand.
const contentPairs = groups[0].pairs;
const lowestOn = (theme, text) => Math.min(...contentPairs.filter((p) => p.text === text).map((p) => p.contrast[theme]));
const lowestBorder = (theme) => Math.min(...groups[0].pairs.map((p) => p.surface).map((surface) => ratio(themes[theme]['border/default'], themes[theme][surface])));
const higherContrast = Object.fromEntries(
  ['light', 'dark'].map((theme) => [
    theme,
    { textSecondary: lowestOn(`${theme}-more`, 'text/secondary'), borderDefault: lowestBorder(`${theme}-more`) },
  ]),
);
// The colors for data are marks, not text: each needs 3 : 1 against every content surface (WCAG 2.2, 1.4.11).
const DATA_MIN = 3;
const dataSurfaces = ['surface/canvas', 'surface/default', 'surface/raised', 'surface/subtle'];
const dataFailures = [];
const data = Object.keys(base.light)
  .filter((name) => name.startsWith('data/'))
  .map((name) => ({
    name,
    contrast: Object.fromEntries(
      ['light', 'dark'].map((theme) => {
        const lowest = Math.min(...dataSurfaces.map((surface) => ratio(themes[theme][name], themes[theme][surface])));
        if (lowest < DATA_MIN) dataFailures.push(`${name} (${theme}): ${lowest} : 1`);
        return [theme, lowest];
      }),
    ),
  }));
// The edge of a color sample shows where the sample ends. It lies on the color, so it is measured on the color that is
// hardest to see, white in Light and black in Dark: 3 : 1 against every content surface (WCAG 2.2, 1.4.11).
const plain = ([r, g, b]) => `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
const swatchEdge = Object.fromEntries(
  [
    ['light', [255, 255, 255]],
    ['dark', [0, 0, 0]],
  ].map(([theme, under]) => {
    const [r, g, b, alpha] = rgba(themes[theme]['border/swatch']);
    const edge = plain([r, g, b].map((c, i) => c * alpha + under[i] * (1 - alpha)));
    return [theme, Math.min(...dataSurfaces.map((surface) => ratio(edge, themes[theme][surface])))];
  }),
);
const swatchFailures = Object.entries(swatchEdge)
  .filter(([, lowest]) => lowest < DATA_MIN)
  .map(([theme, lowest]) => `border/swatch (${theme}): ${lowest} : 1`);
writeFileSync(
  'dist/docs/contrast.json',
  JSON.stringify({ min: pairsSource.min, higherContrast, groups, data: { min: DATA_MIN, surfaces: dataSurfaces, colors: data }, swatchEdge: { min: DATA_MIN, surfaces: dataSurfaces, contrast: swatchEdge } }, null, 2) + '\n',
);
if (failures.length) {
  console.error(`✗ Contrast below ${pairsSource.min} : 1 for allowed pairs:\n  ${failures.join('\n  ')}`);
  process.exit(1);
}
if (dataFailures.length) {
  console.error(`✗ Colors for data below ${DATA_MIN} : 1 on a content surface:\n  ${dataFailures.join('\n  ')}`);
  process.exit(1);
}

// Content on a color the product does not choose takes text/on-dark or text/on-light, whichever has the higher contrast.
// The color on which both are equally good is the worst case: there the pair must still reach the minimum for text.
const onColor = Object.fromEntries(
  ['light', 'dark'].map((theme) => {
    const [high, low] = ['text/on-dark', 'text/on-light'].map((name) => luminance(overWhite(rgba(themes[theme][name]))) + 0.05).sort((x, y) => y - x);
    return [theme, Math.floor(Math.sqrt(high / low) * 100) / 100];
  }),
);
const onColorFailures = Object.entries(onColor)
  .filter(([, worst]) => worst < pairsSource.min)
  .map(([theme, worst]) => `text/on-dark and text/on-light (${theme}): ${worst} : 1 at the worst color`);
if (onColorFailures.length) {
  console.error(`✗ Content on any color below ${pairsSource.min} : 1:\n  ${onColorFailures.join('\n  ')}`);
  process.exit(1);
}
if (swatchFailures.length) {
  console.error(`✗ Edge of a color sample below ${DATA_MIN} : 1 on a content surface:\n  ${swatchFailures.join('\n  ')}`);
  process.exit(1);
}

console.log('✓ Tokens built: dist/css, dist/tailwind, dist/js, dist/docs');
console.log(`✓ Contrast: ${groups.reduce((n, g) => n + g.pairs.length, 0)} pairs ≥ ${pairsSource.min} : 1 in Light and Dark, normal and higher contrast`);
console.log(`✓ Colors for data: ${data.length} colors ≥ ${DATA_MIN} : 1 on every content surface in Light and Dark`);
console.log(`✓ Edge of a color sample: ${swatchEdge.light} : 1 around white in Light, ${swatchEdge.dark} : 1 around black in Dark`);
console.log(`✓ Content on any color: text-on-dark or text-on-light reaches ${Math.min(onColor.light, onColor.dark)} : 1 or more`);
