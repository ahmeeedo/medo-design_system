/**
 * dist/manifest.json (export "@med-o/ui/manifest.json"): what the docs site needs to know about each component, in one
 * file. Per component with a docs page: status, Storybook id, Figma link, the props as the Storybook Playground lists
 * them, the Playground controls, and the docs data of the story file (parameters.medo: usage, a11y, styling).
 *
 * Parts: everything a developer imports for the page, components and functions (Menu: MenuTrigger, MenuItem, Submenu …;
 * Toast: ToastRegion, toast()), with the props from the types – manifest-parts.mjs. `props` stays the list of the
 * Storybook table; `parts` has the inherited ones too, such as `selectedKeys` on a Table.
 *
 * Sizes: the results of the size check (package.json, size-limit), for the page that tells what an import costs.
 *
 * Import path: the subpath export of the module that exports meta.component (subpaths.mjs), so a site can load one
 * component on demand; without meta.component (Toast) the subpath named like the page.
 *
 * Sources – the same ones Storybook uses, so both show the same text:
 *   props        react-docgen on the component file (Storybook's docgen), then the argTypes and args of the story meta.
 *                Descriptions: argTypes > JSDoc > apps/storybook/.storybook/prop-docs.ts (props from React Aria).
 *   status       the tag "status:<level>"; Storybook id from the title.
 * The story files are loaded with Vite (no Storybook build needed). The build fails when a docs page has no
 * component file for meta.component or a prop has no description – the rule of npm run check:docs.
 */
import { spawnSync } from 'node:child_process';
import { globSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { builtinResolvers, parse } from 'react-docgen';
import { sanitize } from 'storybook/internal/csf';
import { createServer } from 'vite';
import { createPartsReader } from './manifest-parts.mjs';
import { exportedName, readSubpaths } from './subpaths.mjs';

const root = fileURLToPath(new URL('./', import.meta.url));
const out = fileURLToPath(new URL('./dist/manifest.json', import.meta.url));
const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

/** The Figma library; parameters.medo.figma holds the node id of the component (set) in it. */
const FIGMA_FILE = 'https://www.figma.com/design/vOTfMtcpCwAJjuSZUkfpfj/med.o-Design-System';
/** What every component takes, left out of the Playground in Storybook too (preview.ts: controls.exclude). */
const EXCLUDED = new Set(['className', 'style', 'id', 'ref']);
/** argTypes in this category are Playground helpers, not props (e.g. "icon" for startIcon / endIcon). */
const PLAYGROUND = 'Playground';
/** What the docs do not write in running text: a middle dot, a dash as a pause, arrows. Code and quoted texts are left alone. */
const MARKS = /·|—|(?<!\d) – | – (?!\d)|[←-⇿➔-➿›»✓✔✗✘]/u;
const reads = (text) => !MARKS.test(text.replace(/`[^`]*`/g, '').replace(/“[^”]*”/g, ''));

/* ---------- docgen: the component files ---------- */

const docgen = new Map();
const resolver = new builtinResolvers.FindExportedDefinitionsResolver();
for (const file of globSync('src/**/*.tsx', { cwd: root })) {
  if (file.endsWith('.stories.tsx') || file.endsWith('story-helpers.tsx')) continue;
  const code = readFileSync(`${root}${file}`, 'utf8');
  let docs = [];
  try {
    docs = parse(code, { filename: `${root}${file}`, resolver });
  } catch {
    // A file without a component definition.
  }
  for (const doc of docs) if (doc.displayName) docgen.set(doc.displayName, doc);
}

/* ---------- story files ---------- */

/* ---------- labels of the Playground controls ---------- */

/** Props whose name says little to somebody who does not write code. One control of a story sets its own with `label`. */
const CONTROL_LABELS = { children: 'Text', 'aria-label': 'Accessible name', defaultValue: 'Selected', defaultPage: 'Page', current: 'Current step', isDirty: 'Unsaved changes', isDismissable: 'Dismissible', commit: 'Applies the choice', trailing: 'Button at the end' };

const sentence = (words) => words.charAt(0).toUpperCase() + words.slice(1);

/** “isPending” → “Pending”, “labelPosition” → “Label position”. */
const controlLabel = (name) =>
  CONTROL_LABELS[name] ?? sentence(name.replace(/^is(?=[A-Z])/, '').replace(/([A-Z])/g, ' $1').trim().toLowerCase());

/** File types and languages are written in capitals. */
const ACRONYMS = new Set(['css', 'html', 'json', 'jsx', 'ts', 'tsx', 'js']);

/** “ghost-danger” → “Ghost danger”, “onClose” → “On close”, no value → “Default”. Sizes and numbers stay as they are: they are names. */
const optionLabel = (option) => {
  if (option === null || option === undefined) return 'Default';
  const text = String(option);
  if (/^[\d:]+$|^\d?x?[sl]$|^\d?xl$|^(sm|md|lg)$/.test(text)) return text;
  if (ACRONYMS.has(text)) return text.toUpperCase();
  const words = text.replaceAll(' - ', ', ').replace(/([a-z])([A-Z])/g, (_, a, b) => `${a} ${b.toLowerCase()}`).replace(/(?<=[a-z])-(?=[a-z])/g, ' ');
  return sentence(words);
};

const server = await createServer({
  root,
  configFile: false,
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, ws: false },
  resolve: { conditions: ['@med-o/source'] },
  optimizeDeps: { noDiscovery: true, include: [] },
});

let components = [];
const problems = [];
const subpaths = readSubpaths();
let reader;
/** Per page what its parts need; they are read once every page is known. */
const pages = [];
try {
  const { sharedPropDocs } = await server.ssrLoadModule(fileURLToPath(new URL('../../apps/storybook/.storybook/prop-docs.ts', import.meta.url)));
  reader = createPartsReader(sharedPropDocs);
  for (const file of globSync('src/**/*.stories.tsx', { cwd: root }).sort()) {
    const module = await server.ssrLoadModule(`/${file}`);
    const meta = module.default;
    if (!meta?.title?.startsWith('Components/') || !meta.tags?.includes('autodocs')) continue;
    const name = meta.title.split('/').at(-1);
    // Without meta.component (e.g. Toast: a function, toast()) the props come from the argTypes alone.
    const component = meta.component;
    const doc = component ? docgen.get(component.displayName ?? component.name) : {};
    if (!doc) {
      problems.push(`${meta.title}: no docgen data for meta.component`);
      continue;
    }
    const entry = describe(name, meta, module.Playground, doc, sharedPropDocs);
    const exportName = component?.displayName ?? component?.name;
    const subpath =
      subpaths.find((s) => exportName && s.values.map(exportedName).includes(exportName)) ??
      subpaths.find((s) => s.subpath === name.split(' & ')[0].toLowerCase().replaceAll(' ', '-'));
    if (!subpath) problems.push(`${meta.title}: no subpath export for ${exportName ?? name}`);
    else entry.import = { path: `${pkg.name}/${subpath.subpath}`, ...(exportName ? { name: exportName } : {}) };
    if (subpath) pages.push({ entry, main: subpath, exportName, folder: file.replaceAll('\\', '/').split('/')[1], title: meta.title });
    components.push(entry);
  }
  const taken = new Set(pages.map((page) => page.main));
  const mains = new Set(pages.map((page) => page.exportName).filter(Boolean));
  /** Which page lists a module that has no page of its own: the first page of its folder (Navigation before Site Footer). */
  const listed = new Map();
  for (const { entry, main, exportName, folder, title } of pages) {
    const modules = modulesOf(main, folder, taken);
    for (const module of modules.slice(1)) {
      if (listed.has(module)) problems.push(`${title}: ${module.subpath} is a part of ${listed.get(module)} already, a part belongs to one page`);
      listed.set(module, title);
      taken.add(module);
    }
    entry.parts = partsOf(modules, exportName, mains);
    checkParts(title, entry.parts);
  }
} finally {
  await server.close();
}

/* ---------- parts ---------- */

/** The first sentence, without the name in front (“Avatar – picture of …”), with a capital letter. */
function summaryOf(text) {
  if (!text) return undefined;
  const plain = text.replace(/\s+/g, ' ').trim().replace(/^[\w ]{2,30} – /, '');
  const sentence = /^.*?(?<!e\.g|i\.e)[.](?=\s|$)/.exec(plain)?.[0] ?? plain;
  return sentence.charAt(0).toUpperCase() + sentence.slice(1);
}

/**
 * The modules a page documents: the one of its component, then the ones next to it that have no page of their own
 * (Table: StaticTable, ColumnsMenu; Date & Time: Calendar, DateField).
 */
function modulesOf(main, folder, taken) {
  const next = subpaths.filter((s) => s !== main && !taken.has(s) && s.module.startsWith(`${folder}/`));
  return [main, ...next];
}

/**
 * What a developer imports for this page, the main component first, then in the order of the index. A module with
 * several pages (Layout: Stack, Grid, Container) gives each page its own export and the ones named after it (GridItem).
 */
function partsOf(modules, main, mains) {
  const parts = [];
  for (const { subpath, module, values } of modules) {
    const file = globSync(`src/${module}.tsx`, { cwd: root })[0];
    const source = file ? readFileSync(`${root}${file}`, 'utf8') : '';
    // What the module passes on from another one belongs to it as well (Select: Option, ListBoxSection).
    const passed = [...source.matchAll(/^export \{([^}]+)\} from/gm)].flatMap(([, names]) => names.split(',').map((n) => n.trim()).filter(Boolean));
    const shared = values.map(exportedName).filter((name) => mains.has(name));
    for (const name of new Set([...values, ...passed].map(exportedName))) {
      if (parts.some((part) => part.name === name)) continue;
      if (shared.length > 1 && name !== main && (mains.has(name) || !name.startsWith(main))) continue;
      const part = reader.readPart(module, name);
      if (!part) continue;
      const types = reader.typesOf(module, part.props);
      parts.push({ ...part, description: summaryOf(part.description), import: `${pkg.name}/${subpath}`, types: types.length ? types : undefined });
    }
  }
  return parts.sort((a, b) => Number(b.name === main) - Number(a.name === main));
}

/** Every part says what it is and what its props do, in whole sentences: the docs show these texts as they are. */
function checkParts(title, parts) {
  for (const part of parts) {
    if (!part.description) problems.push(`${title}: part "${part.name}" has no description`);
    const texts = [[part.name, part.description], ...[part, ...(part.types ?? [])].flatMap((t) => (t.props ?? t.fields).map((prop) => [`${t.name}.${prop.name}`, prop.description]))];
    for (const [name, text] of texts) if (text && !reads(text)) problems.push(`${title}: ${name} is described with a separator or an arrow, write a sentence: ${text}`);
    for (const prop of part.props) if (!prop.description) problems.push(`${title}: prop "${prop.name}" of ${part.name} has no description`);
  }
}

/* ---------- one component ---------- */

function serializable(value) {
  return ['string', 'number', 'boolean'].includes(typeof value) ? value : undefined;
}

function describe(name, meta, playgroundStory, doc, sharedPropDocs) {
  const medo = meta.parameters?.medo ?? {};
  const argTypes = { ...meta.argTypes, ...playgroundStory?.argTypes };
  const args = { ...meta.args, ...playgroundStory?.args };

  // Props: docgen, then argTypes (description and control win), then args that a shared description covers.
  const props = new Map();
  for (const [prop, info] of Object.entries(doc.props ?? {})) {
    props.set(prop, {
      name: prop,
      type: info.tsType?.raw ?? info.tsType?.name,
      required: Boolean(info.required),
      default: info.defaultValue?.value,
      description: info.description || undefined,
    });
  }
  for (const [prop, argType] of Object.entries(argTypes)) {
    if (argType?.table?.category === PLAYGROUND) continue;
    const known = props.get(prop) ?? { name: prop, required: false };
    props.set(prop, { ...known, description: argType?.description || known.description });
  }
  for (const prop of Object.keys(args)) if (!props.has(prop) && sharedPropDocs[prop]) props.set(prop, { name: prop, required: false });
  for (const prop of props.values()) {
    prop.description ??= sharedPropDocs[prop.name];
    // Props from React Aria have no docgen type here; the arg tells it (as Storybook infers it).
    prop.type ??= typeOf(args[prop.name]);
  }

  const list = [...props.values()].filter((p) => !EXCLUDED.has(p.name) && !argTypes[p.name]?.table?.disable);
  for (const p of list) if (!p.description) problems.push(`${meta.title}: prop "${p.name}" has no description`);

  const { automated, ...screenReader } = medo.a11y?.screenReader ?? {};
  return {
    name,
    title: meta.title,
    status: meta.tags.map((t) => /^status:(\w+)$/.exec(t)?.[1]).find(Boolean),
    storybookId: `${sanitize(meta.title)}--docs`,
    figma: medo.figma ? `${FIGMA_FILE}?node-id=${medo.figma.replace(':', '-')}` : undefined,
    subtitle: medo.subtitle,
    description: meta.parameters?.docs?.description?.component,
    props: list,
    playground: playground(argTypes, args),
    usage: medo.usage,
    a11y: medo.a11y ? { ...medo.a11y, screenReader: medo.a11y.screenReader ? screenReader : undefined } : undefined,
    styling: medo.styling,
  };
}

/**
 * The controls of the Playground story: every argType with a control, then every arg without an argType (Storybook
 * infers a Switch or a text field for those). Name, kind, options, default; in the order of argTypes, then args.
 */
function playground(argTypes, args) {
  const controls = [];
  for (const name of new Set([...Object.keys(argTypes), ...Object.keys(args)])) {
    const argType = argTypes[name];
    if (EXCLUDED.has(name) || argType?.control === false || argType?.control?.disable) continue;
    const control = argType?.control?.type ?? argType?.control ?? inferred(args[name]);
    if (!control) continue;
    const entry = { name, label: argType?.label ?? controlLabel(name), control, default: serializable(args[name]) };
    if (argType?.options) {
      entry.options = [...argType.options];
      // The labels are an object with one entry per option. A list would give the methods of a list for options such as “flat”.
      const own = argType.optionLabels;
      if (own !== undefined && (typeof own !== 'object' || Array.isArray(own))) throw new Error(`optionLabels of “${name}” is no object with one label per option.`);
      entry.optionLabels = entry.options.map((option) => (typeof own?.[option] === 'string' ? own[option] : optionLabel(option)));
    }
    // A mapping of plain values travels along (icon → the prop that gets the icon); one with elements does not.
    if (argType?.mapping && Object.values(argType.mapping).every((v) => v === undefined || typeof v === 'string')) entry.mapping = argType.mapping;
    if (argType?.description && argType.table?.category === PLAYGROUND) entry.description = argType.description;
    controls.push(entry);
  }
  return controls.length ? { controls } : undefined;
}

/** The control Storybook infers from an arg value. */
function inferred(value) {
  return { boolean: 'boolean', string: 'text', number: 'number' }[typeof value];
}

function typeOf(value) {
  return { boolean: 'boolean', string: 'string', number: 'number', function: 'function' }[typeof value];
}

/* ---------- sizes ---------- */

/** The bundle sizes of `npm run size` in bytes (minified, gzip): what an app loads for a few typical imports. */
function sizes() {
  const bin = fileURLToPath(new URL('./bin.js', import.meta.resolve('size-limit/package.json')));
  // A size over its limit exits with 1 and still prints the list; the limit itself is the business of npm run size.
  const { stdout } = spawnSync(process.execPath, [bin, '--json'], { cwd: root, encoding: 'utf8' });
  return JSON.parse(stdout).map(({ name, size }) => ({ name, size }));
}

/* ---------- write ---------- */

if (problems.length) {
  console.error(`${problems.sort().join('\n')}\n\n× ${problems.length} problem${problems.length > 1 ? 's' : ''} in the manifest`);
  process.exit(1);
}

components = components.sort((a, b) => a.name.localeCompare(b.name));
mkdirSync(fileURLToPath(new URL('./dist/', import.meta.url)), { recursive: true });
writeFileSync(out, `${JSON.stringify({ package: pkg.name, version: pkg.version, sizes: sizes(), components }, null, 2)}\n`);
console.log(`dist/manifest.json ${components.length} components`);
