import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

function load(path, modules = {}) {
  const exports = {};
  const source = fs.readFileSync(new URL(path, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  vm.runInNewContext(outputText, { exports, URL, require: (name) => modules[name] });
  return exports;
}

const { default: sitemap } = load('../src/app/sitemap.ts', {
  '@/lib/i18n/routes': load('../src/lib/i18n/routes.ts'),
  '@/lib/sanity/fetch': { sanityFetch: async () => [{ slug: 'arcadepulse', updatedAt: '2026-12-01' }, { slug: 'novo-case', updatedAt: '2026-12-02' }] },
  '@/lib/sanity/queries': { projectSitemapQuery: '' },
  '@/lib/site': load('../src/lib/site.ts'),
});

test('every alternate is itself listed and points back with the same alternates', async () => {
  const entries = await sitemap();
  const byUrl = new Map(entries.map((entry) => [entry.url, entry]));
  assert.equal(byUrl.size, entries.length);
  for (const entry of entries.filter((item) => item.alternates)) {
    for (const url of Object.values(entry.alternates.languages)) {
      assert.deepEqual(byUrl.get(url)?.alternates, entry.alternates);
    }
  }
});

test('language pairs use the real routes', async () => {
  const contact = (await sitemap()).find((entry) => entry.url.endsWith('/contato'));
  assert.equal(contact.alternates.languages.en, 'https://rcdesign.com.br/en/contact');
});

test('cases without an English page are listed only in Portuguese', async () => {
  const urls = Array.from(await sitemap()).map((entry) => entry.url).filter((url) => url.includes('novo-case'));
  assert.deepEqual(urls, ['https://rcdesign.com.br/projetos/novo-case']);
});
