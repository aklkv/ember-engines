import Component from '@glimmer/component';
import { getOwner } from '@ember/owner';
import { LinkTo } from '@ember/routing';

// <LinkTo> for the routes the host bound to this engine's `externalRoutes`.
// The engine's router service maps those names for <LinkTo>
// (`qualifyRouteName`), so this only checks them. In the host and in a
// routeless engine, which have no mount point, names are the host's, as with
// v1 <LinkToExternal>.
export default class LinkToExternal extends Component {
  get route() {
    return this.#check(this.args.route);
  }

  get currentWhen() {
    let currentWhen = this.args['current-when'];
    if (typeof currentWhen === 'string') {
      currentWhen.split(' ').forEach((name) => this.#check(name));
    }
    return currentWhen;
  }

  // <LinkTo> refuses `@model` and `@models` together, so pass one of them.
  get models() {
    return this.args.models ?? ('model' in this.args ? [this.args.model] : []);
  }

  #check(name) {
    let owner = getOwner(this);
    if (owner.mountPoint) owner._getExternalRoute(name);
    return name;
  }

  <template>
    <LinkTo
      @route={{this.route}}
      @models={{this.models}}
      @query={{@query}}
      @current-when={{this.currentWhen}}
      @replace={{@replace}}
      @disabled={{@disabled}}
      @activeClass={{@activeClass}}
      @loadingClass={{@loadingClass}}
      @disabledClass={{@disabledClass}}
      ...attributes
    >{{yield}}</LinkTo>
  </template>
}
