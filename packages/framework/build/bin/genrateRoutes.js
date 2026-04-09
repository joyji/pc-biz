const fs = require('fs');
const path = require('path');

function generateRoutes(dir) {
	const routes = [];

	// 读取目录下的所有文件和子目录
	const files = fs.readdirSync(dir, {withFileTypes: true});

	files.forEach(file => {
		let filePath = path.join(dir, file.name);

		if (file.isDirectory()) {
			// 如果是子目录，则递归调用 generateRoutes 函数
			const childRoutes = generateRoutes(filePath);
			routes.push(...childRoutes);
		} else if (file.isFile() && path.extname(file.name) === '.vue') {
			// 如果是 .vue 文件，则生成对应的路由配置
			const routePath = filePath.replace(/\.vue$/, '');
			if (routePath.includes('/app/')) {
				let path = routePath.split('/app/')[1]
				routes.push({
					path: path.endsWith('/index') ? `/${path.split('/index')[0]}` : `/${path}`,
					componentPath: `../../app/${path}.vue`
				})
			}
			if (routePath.includes('/appframe/')) {
				let path = routePath.split('/appframe/')[1]
				routes.push({
					path: path.endsWith('/index') ? `/${path.split('/index')[0]}` : `/${path}`,
					componentPath: `../../appframe/${path}.vue`
				})
			}
		}
	});
	return routes;
}

// 扫描 app 目录下的 .vue 文件生成路由配置
const appRoutes = generateRoutes(path.join(__dirname, '../app'));
console.log('appRoutes', appRoutes)
// 扫描 appFrame 目录下的 .vue 文件生成路由配置
const appFrameRoutes = generateRoutes(path.join(__dirname, '../appframe'));
console.log('appFrameRoutes', appFrameRoutes)

const TEMPLATE = `
export default [
  ${[...appRoutes, ...appFrameRoutes].map(
	route => `
  {
    path: '${route.path}',
    name: '${route.path}',
    component: () => import(
      /* webpackPrefetch: true */
      /* webpackChunkName: "${route.path.split('/')[1].toLowerCase()}-${route.path.split('/')[2] ? route.path.split('/')[2].toLowerCase() : 'index'}" */
      /* @vite-ignore */
      '${route.componentPath}'
    ),
  }`,
)}
];`;

fs.writeFileSync(path.join(__dirname, '../src/router/pageRoutes.js'), TEMPLATE);
