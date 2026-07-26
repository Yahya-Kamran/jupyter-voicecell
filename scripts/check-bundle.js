/*
 * Framework-free integration guard.
 *
 * Asserts that the built prebuilt extension registers the VoiceCell plugin and
 * its notebook-toolbar record button, by inspecting the real build output:
 *   - the compiled JS bundle (voicecell/labextension/static/*.js) for the
 *     plugin id, command, icon and labels;
 *   - the generated settings schema
 *     (voicecell/labextension/schemas/jupyter-voicecell/plugin.json) for the
 *     declarative `jupyter.lab.toolbars` entry that places the command button on
 *     every notebook toolbar.
 * This catches regressions (button/plugin/schema dropped) without a full browser
 * test harness.
 *
 * Usage: node scripts/check-bundle.js
 * Exits non-zero (and prints what is missing) on failure.
 */
'use strict';

const fs = require('fs');
const path = require('path');

const labextDir = path.join(__dirname, '..', 'voicecell', 'labextension');
const staticDir = path.join(labextDir, 'static');
const schemaFile = path.join(
  labextDir,
  'schemas',
  'jupyter-voicecell',
  'plugin.json'
);

if (!fs.existsSync(staticDir)) {
  console.error(
    `[check-bundle] Build output not found: ${staticDir}\n` +
      `Run "jlpm build:prod" (or "jlpm build") first.`
  );
  process.exit(1);
}

const failures = [];

// 1) Compiled JS bundle markers (string literals that survive minification).
const requiredMarkers = [
  'jupyter-voicecell:plugin', // plugin id matches the npm package name
  'voicecell:record-note', // the record command
  'Record Voice Note', // command caption / button tooltip
  'Voice Note', // command label / text fallback
  'voicecell:microphone' // the mic LabIcon
];
const bundle = fs
  .readdirSync(staticDir)
  .filter(f => f.endsWith('.js'))
  .map(f => fs.readFileSync(path.join(staticDir, f), 'utf8'))
  .join('\n');
for (const m of requiredMarkers) {
  if (!bundle.includes(m)) {
    failures.push(`bundle missing marker: ${m}`);
  }
}

// 2) Declarative toolbar button in the shipped settings schema.
if (!fs.existsSync(schemaFile)) {
  failures.push(`schema not found: ${schemaFile}`);
} else {
  const schema = JSON.parse(fs.readFileSync(schemaFile, 'utf8'));
  const items = (schema['jupyter.lab.toolbars'] || {}).Notebook || [];
  const hasButton = items.some(it => it.command === 'voicecell:record-note');
  if (!hasButton) {
    failures.push(
      'schema jupyter.lab.toolbars.Notebook has no item for command voicecell:record-note'
    );
  }
}

if (failures.length > 0) {
  console.error('[check-bundle] FAILED:');
  for (const f of failures) {
    console.error(`  - ${f}`);
  }
  process.exit(1);
}

console.log(
  '[check-bundle] OK - plugin, command/icon, and declarative notebook-toolbar ' +
    'button registration are present:'
);
for (const m of requiredMarkers) {
  console.log(`  + bundle: ${m}`);
}
console.log(
  '  + schema: jupyter.lab.toolbars.Notebook -> voicecell:record-note'
);
