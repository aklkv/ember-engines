// The last 0.x minor carries the runtime as a copy, so it doesn't need
// ember-auto-import. Generated from runtime/src, except <LinkToExternal>,
// which v1 has its own of (#929).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const from = new URL('../runtime/src/', import.meta.url);
const to = new URL('../../../packages/ember-engines/addon/-private/next/', import.meta.url);
const files = ['engine.js', 'define-engines.js', 'external.js', 'services/router.js', '-private/root-owner.js'];

for (let file of files) {
  let source = readFileSync(new URL(file, from), 'utf8')
    // The AMD loader wants no extensions, and Ember 3.28 has no @ember/owner.
    .replace(/from '(\.[^']*)\.js'/g, "from '$1'")
    .replace("from '@ember/owner'", "from '@ember/application'");
  if (file === 'engine.js') source = addVersionCheck(source);
  let target = new URL(file, to);
  mkdirSync(new URL('.', target), { recursive: true });
  writeFileSync(target, source);
}

// The major says it needs Ember 7.2 in its peer dependencies. 0.x can't.
function addVersionCheck(source) {
  let edits = [
    [
      "import EngineInstance from '@ember/engine/instance';\n",
      "import { dependencySatisfies, macroCondition } from '@embroider/macros';\n",
    ],
    [
      'export default class ContractEngine extends Engine {\n',
      `  // Here, because an older Ember fails right after this, looking for a resolver.
  init(...args) {
    if (macroCondition(!dependencySatisfies('ember-source', '>=7.2.0'))) {
      throw new Error("\`Engine\` from 'ember-engines' needs Ember 7.2 or later. Engines that extend 'ember-engines/engine' still work.");
    }
    super.init(...args);
  }

`,
    ],
  ];
  for (let [after, addition] of edits) {
    if (!source.includes(after)) throw new Error(`engine.js changed: ${after}`);
    source = source.replace(after, () => after + addition);
  }
  return source;
}
