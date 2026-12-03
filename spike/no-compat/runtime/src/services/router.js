import RouterService from '@ember/routing/router-service';
import { getOwner } from '@ember/owner';
import { assert } from '@ember/debug';
import { isDestroying } from '@ember/destroyable';
import { rootOwner } from '../-private/root-owner.js';

// An engine's `service:router`: Ember's RouterService, with route names inside
// the engine and the engine's `externalRoutes` as names too. Ember calls
// `qualifyRouteName` for this service's methods and for `<LinkTo>` in the
// engine. The engine base class registers it on each instance.
//
// The router triggers route events only on the application's service, so this
// passes the host's events on. Listeners added here go with the engine.
export default class EngineRouterService extends RouterService {
  #engine = getOwner(this);
  #host = rootOwner(this.#engine).lookup('service:router');
  #routeWillChange = (transition) => this.trigger('routeWillChange', transition);
  #routeDidChange = (transition) => this.trigger('routeDidChange', transition);

  constructor(owner) {
    super(owner);
    this.#host.on('routeWillChange', this.#routeWillChange);
    this.#host.on('routeDidChange', this.#routeDidChange);
  }

  willDestroy() {
    super.willDestroy();
    // When the whole app is torn down, the host's router goes too.
    if (!isDestroying(this.#host)) {
      this.#host.off('routeWillChange', this.#routeWillChange);
      this.#host.off('routeDidChange', this.#routeDidChange);
    }
  }

  // An external route's name maps to the host route its parent bound it to;
  // any other name is a route inside the engine.
  qualifyRouteName(name) {
    let externalRoutes = this.#engine._externalRoutes ?? {};
    if (Object.hasOwn(externalRoutes, name)) return externalRoutes[name];

    let { mountPoint } = this.#engine;
    assert(
      `A routeless engine has no routes of its own, so "${name}" can't be named. Use the *External methods for the host's routes.`,
      mountPoint,
    );
    if (name === 'application') return mountPoint;
    return `${mountPoint}.${name}`;
  }

  // The host's router service, as ember-engines-router-service exposed it.
  get externalRouter() {
    return this.#host;
  }

  get currentRouteName() {
    let name = this.#host.currentRouteName;
    let { mountPoint } = this.#engine;

    // Null when none of the engine's routes is current: before the first
    // transition (as in a rendering test), on a route outside the engine, or
    // in a routeless instance, which has no mount point.
    if (!name || !mountPoint) return null;
    if (name === mountPoint) return 'application';
    if (!name.startsWith(`${mountPoint}.`)) return null;
    return name.slice(mountPoint.length + 1);
  }

  // Without a name, every active route of the engine, as RouterService#refresh
  // does for the app.
  refresh(name) {
    return super.refresh(name || 'application');
  }

  transitionToExternal(name, ...args) {
    return this.#host.transitionTo(this.#external(name), ...args);
  }

  replaceWithExternal(name, ...args) {
    return this.#host.replaceWith(this.#external(name), ...args);
  }

  urlForExternal(name, ...args) {
    return this.#host.urlFor(this.#external(name), ...args);
  }

  isActiveExternal(name, ...args) {
    return this.#host.isActive(this.#external(name), ...args);
  }

  refreshExternal(name, ...args) {
    return this.#host.refresh(this.#external(name), ...args);
  }

  #external(name) {
    return this.#engine._getExternalRoute(name);
  }
}
