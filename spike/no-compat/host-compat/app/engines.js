import { defineEngines } from 'ember-engines-runtime/define-engines';
import blogRoutes from 'blog/routes';
import commentsRoutes from 'comments/routes';
import shopRoutes from 'shop/routes';
import ShopEngine from 'shop/engine';
import WidgetEngine from 'widget/engine';

export default () => defineEngines({
  blog: {
    routes: blogRoutes,
    load: () => import('blog/engine'),
    services: { session: 'session' },
    externalRoutes: { home: 'account', item: 'item', other: 'blog-two' },
  },
  comments: {
    routes: commentsRoutes,
    load: () => import('comments/engine'),
    services: { session: 'session' },
    externalRoutes: { home: 'index' },
  },
  shop: { routes: shopRoutes, engine: ShopEngine, services: { session: 'session' } },
  widget: { engine: WidgetEngine, services: { session: 'session' } },
}, { classic: true });
