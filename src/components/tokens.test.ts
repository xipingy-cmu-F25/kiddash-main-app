/// <reference types="node" />
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

// CLAUDE.md hard rule: tokens only. No raw hex colours or px values in component/screen CSS.
const SRC = join(process.cwd(), 'src');

function cssModules(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return cssModules(path);
    return name.endsWith('.module.css') ? [path] : [];
  });
}

describe('CSS uses design tokens only', () => {
  const files = cssModules(SRC);

  it('finds the CSS modules', () => {
    expect(files.length).toBeGreaterThan(10);
  });

  it.each(files.map((file) => [relative(SRC, file), file] as const))(
    '%s has no raw hex or px',
    (_name, file) => {
      const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
      expect(css.match(/#[0-9a-fA-F]{3,8}\b/g) ?? []).toEqual([]);
      expect(css.match(/\b\d*\.?\d+px\b/g) ?? []).toEqual([]);
    },
  );
});
