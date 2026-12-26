/**
 * Subpath exports (subpaths.mjs): one import path per component module, for apps that load a single component on
 * demand – `import('@med-o/ui/date-picker')` – or want their imports to name the module. A static
 * `import { Button } from '@med-o/ui'` keeps working and bundles the same, as every module is its own file.
 *
 *   node build-exports.mjs           after tsup: writes the type file of each subpath (dist/<module>.d.ts, re-exports
 *                                    from dist/index.d.ts, which holds all types) and fails when package.json lists
 *                                    other subpaths than src/index.ts exports from.
 *   node build-exports.mjs --write   puts the subpaths into package.json "exports" (after ".", before the files).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { exportEntry, exportedName, readSubpaths } from './subpaths.mjs';

const pkgFile = new URL('./package.json', import.meta.url);
const pkg = JSON.parse(readFileSync(pkgFile, 'utf8'));
const subpaths = readSubpaths();

const { '.': main, ...rest } = pkg.exports;
const others = Object.fromEntries(Object.entries(rest).filter(([key, value]) => !isSubpath(value)));
const expected = { '.': main, ...Object.fromEntries(subpaths.map((s) => [`./${s.subpath}`, exportEntry(s)])), ...others };

function isSubpath(value) {
  return typeof value === 'object' && typeof value.default === 'string' && subpaths.some((s) => value.default === `./dist/${s.module}.js`);
}

if (process.argv.includes('--write')) {
  pkg.exports = expected;
  writeFileSync(pkgFile, `${JSON.stringify(pkg, null, 2)}\n`);
  console.log(`package.json: ${subpaths.length} subpath exports`);
  process.exit(0);
}

if (JSON.stringify(pkg.exports) !== JSON.stringify(expected)) {
  console.error('package.json "exports" does not match the modules of src/index.ts. Run: npm run exports -w @med-o/ui');
  process.exit(1);
}

/** What a module passes on from another one, such as `Option` from the Select: the main entry has it once, the path has it too. */
const passedOn = (source) =>
  [...source.matchAll(/^export \{([^}]+)\} from '\.\.\/[^']+';/gm)].flatMap(([, names]) => names.split(',').map((name) => name.trim()).filter(Boolean));

for (const subpath of subpaths) {
  const { module, types } = subpath;
  const source = readFileSync(new URL(exportEntry(subpath)['@med-o/source'], import.meta.url), 'utf8');
  const values = [...new Set([...subpath.values, ...passedOn(source)])];
  const lines = [
    values.length && `export { ${values.map(exportedName).join(', ')} } from '../index.js';`,
    types.length && `export type { ${types.map(exportedName).join(', ')} } from '../index.js';`,
  ].filter(Boolean);
  writeFileSync(new URL(`./dist/${module}.d.ts`, import.meta.url), `${lines.join('\n')}\n`);
}
console.log(`dist: ${subpaths.length} subpath type files`);
