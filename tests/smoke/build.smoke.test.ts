import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';

test('@smoke production frontend output contains loadable assets', async () => {
  const outputDirectory = path.resolve('client', 'dist');
  const html = await readFile(path.join(outputDirectory, 'index.html'), 'utf8');
  const scriptPath = html.match(/src="([^"]+\.js)"/)?.[1];
  const stylesheetPath = html.match(/href="([^"]+\.css)"/)?.[1];

  assert.ok(scriptPath, 'built HTML should reference a JavaScript bundle');
  assert.ok(stylesheetPath, 'built HTML should reference a stylesheet');
  await access(path.join(outputDirectory, scriptPath.replace(/^[/\\]/, '')));
  await access(
    path.join(outputDirectory, stylesheetPath.replace(/^[/\\]/, ''))
  );
});
