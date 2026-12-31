import { external } from 'ember-engines-runtime/external';

export const home = external();
export const item = external('item_id');
export const other = external();

export default function () {
  this.route('post', { path: '/post/:id' });
  this.mount('comments');
}
