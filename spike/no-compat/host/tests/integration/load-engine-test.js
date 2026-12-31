import { module, test } from 'qunit';
import { setupTest } from 'ember-qunit';
import { loadEngine } from 'ember-engines/test-support';

module('Integration | loadEngine', function (hooks) {
  setupTest(hooks);

  // One lazy, one eager.
  for (let name of ['blog', 'shop']) {
    test(`loads ${name} from the host's table`, async function (assert) {
      let engine = await loadEngine(name);
      assert.strictEqual(engine.base.engineName, name);
      assert.strictEqual(engine.lookup('service:session'), this.owner.lookup('service:session'));
    });
  }
});
