// The host's table of engines. The key is the engine's name, so neither the
// engine nor its package.json has to repeat it, and the host decides what's
// lazy: `load` splits the engine off, `engine` bundles it.
function named(name, Engine) {
  return {
    default: class extends Engine {
      engineName = name;
    },
  };
}

// Returns the `engines` map and the resolver modules for the Application class.
// `classic` uses the module names that ember-resolver expects.
export function defineEngines(table, { classic = false } = {}) {
  let engines = {};
  let modules = {};
  let bundles = (globalThis._embroiderEngineBundles_ ??= []);

  for (let [name, { routes, engine, load, services, externalRoutes }] of Object.entries(table)) {
    let key = classic ? `${name}/engine` : `./engines/${name}`;
    engines[name] = {
      dependencies: { services: services && [services], externalRoutes },
    };
    if (routes) modules[classic ? `${name}/routes` : `./route-maps/${name}`] = { default: routes };
    if (load) {
      bundles.push({
        names: [name],
        load: async () => ({ default: { [key]: named(name, (await load()).default) } }),
      });
    } else {
      modules[key] = named(name, engine);
    }
  }

  return { engines, modules };
}
