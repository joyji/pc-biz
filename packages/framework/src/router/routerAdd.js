const findAndImportComponent = (context, url, dirName) =>{  
	const keys = context.keys();  
	for (let i = 0; i < keys.length; i++) {  
		const path = keys[i].replace(/^\.\//, '').replace(/\.vue$/, '');  
		if (`/${path}` === url) {  
			return () => import(/* @vite-ignore */ `../../${dirName}/${path}.vue`)
			.catch(() => import(/* @vite-ignore */ `../../${dirName}/${path}/index.vue`))
			.catch(err => {
				console.log(err)
				throw err
			})
			.catch(() => import(/* @vite-ignore */ '../framework/Container/NotFound.vue'))
		}  
	}  
	return null; 
} 

const getCom = (url) => {
	let com;
	url = url.replace(/\r\n/g, '');
	// 由于在vite:dynamic-import-vars 插件中需要加扩展名，导致以下代码在hmr更新中无法具体匹配
	// 例：http://127.0.0.1:3005/#/ShowCase/DetailInfo/Group?JTdCJTIyX19pZCUyMiUzQSUyMkQxMC0yMC0yMCUyMiUyQyUyMl9fbmFtZSUyMiUzQSUyMiVFOCVBRiVBNiVFNiU4MyU4NSVFNiU5QyU4OSVFNSU4OCU4NiVFNyVCQiU4NCUyMiUyQyUyMl9fcGF0aG5hbWUlMjIlM0ElMjJTaG93Q2FzZSUyRkRldGFpbEluZm8lMkZHcm91cCUyMiUyQyUyMl9fdXNyaWQlMjIlM0ElMjJzeXN0ZW0lMjIlN0Q=
	// 在Group中，具体组件路径为 Group/index.vue , hmr 则会更新 Group.vue ,从而导致 Group.vue 这个文件未找到, 热更新失效
	// const com = () => import(/* @vite-ignore */ `../../app${url}`)
	// 	.catch(() => import(/* @vite-ignore */ `../../appframe${url}`)
	// 		.catch(() => import(/* @vite-ignore */ '../framework/Container/NotFound')))
	if (process.env.NODE_ENV === 'development') {
		const __modules = import.meta.glob(['../../app/**/*.vue', '../../appframe/**/*.vue']);
		for (let dir in __modules) {
			let __k = dir.split('/').slice(3).join('/').replace(/.vue$/,'');
			if (`/${__k}` === url) {
				com = __modules[dir];
				break;
			}
		}
	} else {
		const appContext = require.context('../../app', true, /\.vue$/);  
		const appframeContext = require.context('../../appframe', true, /\.vue$/);
		com = findAndImportComponent(appContext, url, 'app') || findAndImportComponent(appframeContext, url, 'appframe'); 
	}
	if (!com) {
		com = () => import(/* @vite-ignore */ '../framework/Container/NotFound.vue')
	}
	return com
}

const routerAdd = async (router, to, from, next) => {
	if (to.name) {
		next()
	} else {
		const route = {
			path: to.path,
			name: to.path,
			meta: to,
			component: getCom(to.path)
		}
		await router.addRoute('Home', route)
		next({
			...to,
			replace: true
		})
	}
}
export default routerAdd
