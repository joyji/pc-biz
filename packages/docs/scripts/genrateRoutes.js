/* eslint-disable @typescript-eslint/no-var-requires */
const globby = require('globby');
const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const { ESLint } = require('eslint');

(async () => {
  const paths = await globby('../components/src/*/index.md');
  const antdPaths = await globby('antdComponents/*/index.md');
  const components = {};
  const antdComponents = {};
  paths.forEach(path => {
    const content = fs.readFileSync(path).toString();
    const componentName = path.split('/')[3];
    const { data } = matter(content);
    components[componentName] = { ...components[componentName], ...data };
  });
  antdPaths.forEach(path => {
    const content = fs.readFileSync(path).toString();
    const componentName = path.split('/')[1];
    const { data } = matter(content);
    antdComponents[componentName] = { ...antdComponents[componentName], ...data };
  });
  const TEMPLATE = `
export default [
  ${Object.keys(components).map(
    component => `
  {
    path: 'ro-${component}:lang(-cn)?',
    meta: ${JSON.stringify(components[component])},
    component: () => import('../../../components/src/${component}/demo/index.vue'),
  }`,
  )},
  ${Object.keys(antdComponents).map(
    component => `
  {
    path: 'na-${component}:lang(-cn)?',
    meta: ${JSON.stringify(antdComponents[component])},
    component: () => import('../../antdComponents/${component}/demo/index.vue'),
  }`,
  )}
];`;

  const engine = new ESLint({
    fix: true,
    useEslintrc: false,
    baseConfig: require(path.join(process.cwd(), '.eslintrc.js')),
  });

  const report = await engine.lintText(TEMPLATE);

  fs.writeFileSync('src/router/demoRoutes.js', report[0].output);
})();
