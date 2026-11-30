/**
 * The subpath exports of @med-o/ui: one per module the index exports from – `@med-o/ui/button`, `@med-o/ui/date-picker`,
 * `@med-o/ui/quick-search` –, named after the module file in kebab case. Read from src/index.ts, so the list cannot
 * drift from the main entry. Utilities (src/utils: Highlight, useMediaQuery) and the date helpers from
 * @internationalized/date stay on the main entry only.
 * Used by build-exports.mjs (package.json exports, the type files) and build-manifest.mjs (the import path per component).
 */
import { readFileSync } from 'node:fs';

const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

/** [{ subpath: 'icon-button', module: 'icon-button/IconButton', values: [...], types: [...] }], in index order. */
export function readSubpaths(indexFile = new URL('./src/index.ts', import.meta.url)) {
  const source = readFileSync(indexFile, 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  const modules = new Map();
  for (const [, type, names, from] of source.matchAll(/export (type )?\{([^}]+)\} from '\.\/([^']+)'/g)) {
    if (from.startsWith('utils/')) continue;
    const entry = modules.get(from) ?? { subpath: kebab(from.split('/').pop()), module: from, values: [], types: [] };
    for (const name of names.split(',').map((n) => n.trim()).filter(Boolean)) (type ? entry.types : entry.values).push(name);
    modules.set(from, entry);
  }
  const list = [...modules.values()];
  const seen = new Map();
  for (const entry of list) {
    if (seen.has(entry.subpath)) throw new Error(`Subpath "${entry.subpath}" for ${seen.get(entry.subpath)} and ${entry.module}`);
    seen.set(entry.subpath, entry.module);
  }
  return list;
}

/** "Button as AriaButton" → the exported name. */
export const exportedName = (spec) => spec.split(/\s+as\s+/).pop();

/** The package.json exports entry of a subpath. */
export const exportEntry = ({ module }) => ({
  '@med-o/source': `./src/${module}.${moduleExtension(module)}`,
  types: `./dist/${module}.d.ts`,
  default: `./dist/${module}.js`,
});

function moduleExtension(module) {
  try {
    readFileSync(new URL(`./src/${module}.tsx`, import.meta.url));
    return 'tsx';
  } catch {
    return 'ts';
  }
}
