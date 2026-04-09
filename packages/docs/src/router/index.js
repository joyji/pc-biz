/* eslint-disable import/no-unresolved */
import Layout from '../layouts/index.vue';
import Iframe from '../layouts/Iframe.vue';
// import Iframe from '../components/iframe.jsx';
import demoRoutes from './demoRoutes';
// import otherRoutes from './otherRoutes';
import {createRouter, createWebHashHistory} from 'vue-router';
import CodeSandBox from '../codeSandBox/index.vue';
const routes = [
  // ...otherRoutes,
  {
    path: '/codeSandBox',
    component: CodeSandBox
  },
  {
    path: '/components',
    component: Layout,
    children: [
      {
        path: 'overview:lang(.*)',
        component: () => import('../views/ComponentOverview.vue'),
      },
      ...demoRoutes,
    ],
  },
  {
    path: '/iframe',
    component: Iframe,
    children: [
      {
        path: 'layout:lang(.*)',
        meta: {
          category: 'Components',
          subtitle: '布局',
          type: '布局',
          cols: 1,
          title: 'Layout',
          cover: 'https://gw.alipayobjects.com/zos/alicdn/hzEndUVEx/Layout.svg',
        },
        props: route => {
          const hash = route.hash.replace('#', '');
          return { iframeName: hash };
        },
        component: () => import('../../innerComponents/layout/demo/index.vue'),
      },
      // {
      //   path: 'float-button:lang(.*)',
      //   meta: {
      //     category: 'Components',
      //     subtitle: '悬浮按钮',
      //     type: '悬浮按钮',
      //     cols: 1,
      //     title: 'FloatButton',
      //     cover:
      //       'https://mdn.alipayobjects.com/huamei_7uahnr/afts/img/A*HS-wTIIwu0kAAAAAAAAAAAAADrJ8AQ/original',
      //   },
      //   props: route => {
      //     const hash = route.hash.replace('#', '');
      //     return { iframeName: hash };
      //   },
      //   component: () => import('../../../components/float-button/demo/index.vue'),
      // },
    ],
  },
  {
    path: '/docs',
    component: Layout,
    // props: route => {
    //   const name = route.path.split('/docs/vue/')[1].split('/')[0];
    //   return { name, showApi: true };
    // },
    children: [
      {
        path: 'vue/introduce-cn',
        meta: { enTitle: 'Amix', title: 'Amix', category: 'docs' },
        component: () => import('../vueDocs/introduce.zh-CN.md'),
      },
      {
        path: 'vue/getting-started-cn',
        meta: { enTitle: 'Getting Started', title: '快速上手', category: 'docs' },
        component: () => import('../vueDocs/getting-started.zh-CN.md'),
      },
      {
        path: 'vue/diff-cn',
        meta: { enTitle: 'ReactToVue', title: '从React到Vue', category: 'docs' },
        component: () => import('../vueDocs/react-and-vue.zh-CN.md'),
      },
      {
        path: 'vue/optimize-cn',
        meta: { enTitle: 'Optimize', title: '优化点', category: 'docs' },
        component: () => import('../vueDocs/optimize.zh-CN.md'),
      },
      {
        path: 'vue/extension-cn',
        meta: { enTitle: 'VS Code', title: 'VS Code插件', category: 'docs' },
        component: () => import('../vueDocs/vs-code-extension.zh-CN.md'),
      },
      {
        path: 'vue/faq-cn',
        meta: { enTitle: 'FAQ', title: '常见问题', category: 'docs' },
        component: () => import('../vueDocs/faq.zh-CN.md'),
      },
      {
        path: 'vue/changelog-cn',
        meta: { enTitle: 'Change Log', title: '更新日志', category: 'docs' },
        component: () => import('../../../framework/CHANGELOG.md'),
      },
      // {
      //   path: 'vue/changelog',
      //   meta: { enTitle: 'Change Log', title: '更新日志', category: 'docs' },
      //   component: () => import('../../../CHANGELOG.en-US.md'),
      // },
      { path: '', redirect: '/docs/vue/introduce/' },
    ],
  },
  {
    path: '/theme-editor',
    component: () => import('../views/theme-editor/index.vue'),
  },
  {
    path: '/theme-editor-cn',
    component: () => import('../views/theme-editor/index.vue'),
  },
  { path: '/debugger', component: () => import('../../debugger') },
  { path: '/:lang(.*)', redirect: '/components/overview-cn' },
];

export default createRouter({
  history: createWebHashHistory(),
  fallback: false,
  routes,
  scrollBehavior: to => {
    if (to.hash) {
      return { el: to.hash, top: 80, behavior: 'auto' };
    }
  },
});
