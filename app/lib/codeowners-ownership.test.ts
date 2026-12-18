// @vitest-environment node

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

// Proof for .github/CODEOWNERS. GitHub applies the LAST matching pattern, so
// this reads the file, matches each sample path the way GitHub does, and says
// whether the owner team owns it. The file is read from CODEOWNERS_FILE when
// that is set (to prove an older copy of the file), else from .github/CODEOWNERS.

const OWNER = '@branchLeft/branchleft-admin';

interface Rule {
  pattern: string;
  owners: string[];
}

const CATCH_ALLS = new Set(['*', '**', '/*', '/**', '**/*']);

function rootFile(relative: string): string {
  return resolve(new URL('../..', import.meta.url).pathname, relative);
}

function codeownersPath(): string {
  const override = process.env.CODEOWNERS_FILE;
  return override ? resolve(process.cwd(), override) : rootFile('.github/CODEOWNERS');
}

function parseRules(source: string): Rule[] {
  const rules: Rule[] = [];
  for (const raw of source.split('\n')) {
    const line = raw.trim();
    if (line === '' || line.startsWith('#')) continue;
    const [pattern, ...owners] = line.split(/\s+/);
    rules.push({ pattern, owners });
  }
  return rules;
}

// A gitignore-style pattern as GitHub reads it in CODEOWNERS: a leading slash
// anchors to the root, a trailing slash means a directory and everything under
// it, a pattern with no slash matches at any depth, `*` stays inside one path
// segment and `**` crosses segments.
function patternRegex(pattern: string): RegExp {
  const anchored = pattern.startsWith('/');
  let body = pattern.replace(/^\/+/, '');
  const directoryOnly = body.endsWith('/');
  body = body.replace(/\/+$/, '');
  if (!anchored && !body.includes('/')) body = `**/${body}`;
  let out = '';
  let i = 0;
  while (i < body.length) {
    if (body.startsWith('**/', i)) {
      out += '(?:.*/)?';
      i += 3;
    } else if (body.startsWith('/**', i) && i + 3 === body.length) {
      out += '/.*';
      i += 3;
    } else if (body[i] === '*') {
      out += '[^/]*';
      i += 1;
    } else {
      out += body[i].replace(/[.+^${}()|[\]\\]/g, '\\$&');
      i += 1;
    }
  }
  const tail = directoryOnly ? '/.*' : '(?:/.*)?';
  return new RegExp(`^${out}${tail}$`);
}

function ownersOf(rules: Rule[], path: string): string[] {
  let found: string[] = [];
  for (const rule of rules) {
    if (patternRegex(rule.pattern).test(path)) found = rule.owners;
  }
  return found;
}

const rules = parseRules(readFileSync(codeownersPath(), 'utf8'));

// Reader-facing words and the files that show them: owned.
const OWNED: ReadonlyArray<readonly [string, string]> = [
  ['.github/CODEOWNERS', 'the rules themselves'],
  ['app/content/Footer.tsx', 'page copy module'],
  ['app/content/register-messages.ts', 'register form copy'],
  ['app/lib/pages.ts', 'page titles and descriptions'],
  ['app/components/RegisterForm.tsx', 'form labels and wording'],
  ['app/components/DateNote.tsx', 'launch-date wording'],
  ['public/robots.txt', 'public file'],
];

// Code that holds no reader-facing words: released to agent review.
const RELEASED: ReadonlyArray<readonly [string, string]> = [
  ['app/lib/security-headers.ts', 'security headers'],
  ['app/lib/register.server.ts', 'register logic'],
  ['app/lib/sendRegisterEmail.server.ts', 'operator email transport, no reader copy'],
  ['app/routes.ts', 'route table'],
  ['app/styles/site.css', 'styles'],
];

describe('CODEOWNERS file shape', () => {
  it('has rules', () => {
    expect(rules.length).toBeGreaterThan(0);
  });

  it('has no catch-all line', () => {
    expect(rules.filter((rule) => CATCH_ALLS.has(rule.pattern))).toEqual([]);
  });

  it('names only the owner team on every line', () => {
    for (const rule of rules) {
      expect(rule.owners, rule.pattern).toEqual([OWNER]);
    }
  });
});

describe('CODEOWNERS ownership of sample paths', () => {
  it.each(OWNED)('owns %s (%s)', (path) => {
    expect(ownersOf(rules, path)).toEqual([OWNER]);
  });

  it.each(RELEASED)('does not own %s (%s)', (path) => {
    expect(ownersOf(rules, path)).toEqual([]);
  });
});
