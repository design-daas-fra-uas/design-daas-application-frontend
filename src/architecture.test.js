import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

// The folder rules of the frontend, checked on the imports of every source file:
//   features/<name>  admin, user and auth never import each other; every feature may use
//                    the shared folders and features/monitoring (shown to admins and users)
//   shared folders   components, hooks, utils, api, auth and constants never import a feature
const SRC = path.resolve(import.meta.dirname);
const SHARED = ['components', 'hooks', 'utils', 'api', 'auth', 'constants'];
const SHARED_FEATURE = 'monitoring';

const sourceFiles = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return name === 'assets' ? [] : sourceFiles(full);
    return /\.(js|jsx)$/.test(name) && !name.endsWith('.test.js') && !name.endsWith('.test.jsx') ? [full] : [];
  });

const importsOf = (file) =>
  [...readFileSync(file, 'utf8').matchAll(/(?:from|import\()\s*['"](\.[^'"]*)['"]/g)].map((match) =>
    path.relative(SRC, path.resolve(path.dirname(file), match[1])),
  );

const areaOf = (relative) => {
  const [top, second] = relative.split(path.sep);
  return top === 'features' ? `features/${second}` : top;
};

describe('folder structure', () => {
  const files = sourceFiles(SRC);

  it('keeps the features apart', () => {
    const violations = [];
    for (const file of files) {
      const own = areaOf(path.relative(SRC, file));
      if (!own.startsWith('features/')) continue;
      for (const target of importsOf(file)) {
        const area = areaOf(target);
        if (area.startsWith('features/') && area !== own && area !== `features/${SHARED_FEATURE}`) {
          violations.push(`${path.relative(SRC, file)} -> ${target}`);
        }
        if (own === `features/${SHARED_FEATURE}` && area.startsWith('features/') && area !== own) {
          violations.push(`${path.relative(SRC, file)} -> ${target}`);
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it('keeps the shared folders free of features', () => {
    const violations = [];
    for (const file of files) {
      const own = areaOf(path.relative(SRC, file));
      if (!SHARED.includes(own)) continue;
      for (const target of importsOf(file)) {
        if (areaOf(target).startsWith('features/')) violations.push(`${path.relative(SRC, file)} -> ${target}`);
      }
    }
    expect(violations).toEqual([]);
  });

  it('has no folder with more than 12 files', () => {
    const crowded = [];
    const walk = (dir) => {
      const entries = readdirSync(dir);
      const count = entries.filter((name) => statSync(path.join(dir, name)).isFile()).length;
      if (count > 12 && !dir.includes('assets') && !dir.endsWith('locales') && !dir.endsWith('styles')) {
        crowded.push(`${path.relative(SRC, dir)} (${count})`);
      }
      entries
        .filter((name) => statSync(path.join(dir, name)).isDirectory())
        .forEach((name) => walk(path.join(dir, name)));
    };
    walk(SRC);
    expect(crowded).toEqual([]);
  });
});
