import { dependencySatisfies, macroCondition } from '@embroider/macros';
import { Engine, LinkToExternal, defineEngines, external } from 'ember-engines';
import { module, test } from 'qunit';

const isTooOld = macroCondition(dependencySatisfies('ember-source', '>=7.2.0'))
  ? false
  : true;

class BlogEngine extends Engine {
  engineName = 'blog';
  modules = {};
}

module('Unit | index', function () {
  test('importing it works on every supported Ember', function (assert) {
    assert.ok(Engine);
    assert.ok(LinkToExternal);
    assert.strictEqual(typeof defineEngines, 'function');
    assert.strictEqual(typeof external, 'function');
  });

  (isTooOld ? test.skip : test)('the new Engine works', function (assert) {
    assert.ok(BlogEngine.create().buildInstance());
  });

  (isTooOld ? test : test.skip)(
    'the new Engine says which Ember it needs',
    function (assert) {
      assert.throws(() => BlogEngine.create(), /needs Ember 7\.2 or later/);
    },
  );
});
