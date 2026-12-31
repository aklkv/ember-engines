import Engine from 'ember-engines-runtime/engine';

(globalThis.__engineLoads ??= []).push('shop');

// Eager in both hosts' tables: the host bundles this engine and registers
// it at boot, so entering it loads nothing.
export default class ShopEngine extends Engine {
  modules = import.meta.glob('./{templates,routes,controllers,services}/**/*.{js,gjs,ts,gts}', {
    eager: true,
  });
  requires = { services: ['session'] };
}
