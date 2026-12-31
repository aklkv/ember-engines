import Application from '@ember/application';
import * as UiIntl from 'ui-kit/services/ui-intl';
import { engines, modules as engineModules } from './engines.js';
import config from './config/environment.js';
import Router from './router.js';

export default class App extends Application {
  modules = {
    './router': Router,
    './config/environment': config,
    ...import.meta.glob('./{routes,templates,controllers,services}/**/*.{js,gjs,ts,gts}', {
      eager: true,
    }),
    './services/ui-intl': UiIntl,
    // Every route map and eager engine, nested ones included. Lazy engines
    // aren't here until their first visit: `defineEngines()` lists them
    // in `_embroiderEngineBundles_`, where @embroider/router finds them.
    ...engineModules,
  };

  engines = engines;
}
