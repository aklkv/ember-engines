import Application from '@ember/application';
import compatModules from '@embroider/virtual/compat-modules';
import Resolver from 'ember-resolver';
import loadInitializers from 'ember-load-initializers';
// v1 ember-engines is installed here too, the way an app looks mid-migration.
// Its initializer still patches EngineInstance; the v2 engines don't rely on
// it, because they extend `Engine` from 'ember-engines', which also registers
// each engine's router service.
import config from './config/environment.js';
import defineTable from './engines.js';

// Called here, not in engines.js: compat's entrypoint imports that file and then
// replaces the global list of lazy engines, which would drop these.
const { engines, modules } = defineTable();

export default class App extends Application {
  modulePrefix = config.modulePrefix;
  Resolver = Resolver.withModules({ ...compatModules, ...modules });

  engines = {
    ...engines,
    // A v1 engine, configured the same way.
    classic: {
      dependencies: { services: ['session'], externalRoutes: { home: 'index', blog: 'blog' } },
    },
  };
}

loadInitializers(App, config.modulePrefix, compatModules);
