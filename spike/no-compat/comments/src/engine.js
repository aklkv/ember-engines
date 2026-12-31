import Engine from 'ember-engines-runtime/engine';
import './styles.css';

(globalThis.__engineLoads ??= []).push('comments');

export default class CommentsEngine extends Engine {
  modules = import.meta.glob('./{templates,routes,controllers,services}/**/*.{js,gjs,ts,gts}', {
    eager: true,
  });

  requires = { services: ['session'], externalRoutes: ['home'] };
}
