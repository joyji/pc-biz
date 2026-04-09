import { createRouter, createWebHashHistory } from 'vue-router'
import { cache, secretTools, securityConfig } from '@amix/tools'
import routerAdd from './routerAdd'
import { SSO } from '../../profile.json'
import serviceContext from '../../serviceContext'
import axios from 'axios'
import { Modal } from '@amix/components'
import config from "@/lib/config";
import CircularJSON from 'circular-json'
let router=undefined;
//sso
if (process.env.INJECT && process.env.INJECT.vueAppEnv) {
	const staticRouters = [
		{
			name: 'SSO',
			path: '/auth/call_back',
		},		
		{
			name: 'Login',
			path: '/auth/login',
			component: () => import(/* webpackChunkName: "login" */ '../framework/Login/AuthLogin.vue')
		},
		{
			name: 'Home',
			path: '/',
			component: () => import('../framework/Container/App.vue'),
			children: [
				// 某些不在后端存储，但需要打开的页面路由
				{
					path: '/System/SystemManage/DisplayTemplate/TemplateDetail',
					component: () => import('../../appframe/System/SystemManage/DisplayTemplate/TemplateDetail/index.vue'),
					name: 'TemplateDetail'
				}
			]
		}
	]
	router = createRouter({
		history: createWebHashHistory(process.env.BASE_URL),
		routes: staticRouters
	})

	router.beforeEach(async (to, from, next) => {
		console.error('---------to.path-------------:',to.path)
		//回调单点登录
		if (to.path === '/auth/call_back') {
			let code = to.query.code;
			if (!code) {
				if (process.env.NODE_ENV == 'production') {
					let env = process.env.INJECT.vueAppEnv
					if (env) {
						let globalConfig = await import(`../../global.${env}.json`)
						console.error('---------单点登录1:ssoUrl-------------:',globalConfig.ssoUrl)
						window.location.replace(globalConfig.ssoUrl)
						return
					}
				} else {
					console.error('---------单点登录2:reload-------------')
					window.location.reload()
				}
				console.error('---------单点登录3-------------')
				return 
			}

			const _KEY_ = secretTools.createKey();
			cache.setItem('_KEY_', _KEY_);
			let loginParams = { _KEY_ };
			if (config.encryptionType === 'DEFAULT') {
				const GCM_IV = secretTools.AES_createIV();
				cache.setItem('AES_GCM_PKCS5_IV', GCM_IV);
				loginParams = { ...loginParams, AES_GCM_PKCS5_IV: GCM_IV };
			}
			const encryptedData = secretTools.doAsymmetricEncrypt(JSON.stringify(loginParams));
			const destinyKey = secretTools.createAsymmetricDestinyKey(encryptedData);
			console.error('--------获取getSessionId-------------:',cache.getSessionId())
			if(cache.getSessionId()){
				console.error('--------logout调用开始-------------')
				await axios.post(`${serviceContext('config')}/logout`,
					{},
					{
					  headers: {
						'X-Requested-With': 'XMLHttpRequest'
					  }
					}
				  )
				console.error('--------logout调用结束-------------')
			}
			console.error('--------sso/logon调用开始---------------')
			axios.post(`${serviceContext('config')}/sso/logon`, encryptedData, {
				headers: {
					'Authorization': 'Bearer ' + code,
					'X-Requested-With': 'XMLHttpRequest',
					'destinyKey': destinyKey,
				}
			}).then(async (response) => {
				const result = response.data
				const headers = response.headers
				console.error('--------sso/logon调用结束---------------',response)
				if (headers['www-authenticate'] && response.status === 401) {
					if(process.env.INJECT&&process.env.INJECT.vueAppEnv){
						let env = process.env.INJECT.vueAppEnv
						cache.clear()
						let globalConfig = await import(`../../global.${env}.json`)
						console.error('--------replace logoutUrl---------------')
						window.location.replace(globalConfig.logoutUrl)
					  }else{
						cache.clear()
						console.error('--------reload---------------')
						window.location.reload()
					  }
				} else {
					// 获取响应头
					const _KEY_ = cache.getItem('_KEY_')
					const GCM_IV = cache.getItem('AES_GCM_PKCS5_IV')
					const destinyKeyResponse = headers.destinykey

					if (destinyKeyResponse === undefined || destinyKeyResponse === '') {
						console.error(securityConfig.RESPONSE_DIGEST_NULL)
						return
					}

					const plaintHeaderStr = secretTools.doSymmetricDecrypt(destinyKeyResponse, _KEY_, GCM_IV)
					const header = CircularJSON.parse(plaintHeaderStr)

					// 判断时间戳
					if (new Date().getTime() - header.timeStamp > securityConfig.TIME_INTERVAL_AES) {
						console.error(securityConfig.TIME_INTERVAL_MESSAGE)
						return
					}

					// 计算摘要，判断合法性
					const digest = secretTools.getDigest(response.request.response)
					if (digest !== header.digest) {
						console.error(securityConfig.RESPONSE_DIGEST_ERROR)
						return
					}

					let res = CircularJSON.parse(secretTools.doSymmetricDecrypt(result, _KEY_, GCM_IV))
					if (res.code === 'Success') {
						const session = 'X-SESSION-TOKEN';
						if (res[session]) {
							cache.setUser(res.user || {});
							cache.setSessionId(res[session]);

							// window.location.replace('/')
							router.replace('/');
						} else {
						}
					}
				}


			}).catch(async(e) => {
				
				if(process.env.INJECT&&process.env.INJECT.vueAppEnv){
					let env = process.env.INJECT.vueAppEnv
					cache.clear()
					let globalConfig = await import(`../../global.${env}.json`)
					console.error('--------登录失败1---------------')
					window.location.replace(globalConfig.logoutUrl)
				  }else{
					cache.clear()
					console.error('--------登录失败2---------------')
					window.location.reload()
				  }
				// Modal.error({
				// 	title: '登录失败',
				// 	content: e.message
				// })
			})
		} else if (to.path === '/auth/login') {
			console.error('---------/auth/login-------------')
			next()
		} else {
			console.error('---------其他登录情况-------------')
			const sessionId = cache.getItem('SessionId')
			if (sessionId) {
				await routerAdd(router, to, from, next)
			} else {
				if (process.env.NODE_ENV == 'production') {
					let env = process.env.INJECT.vueAppEnv
					if (env) {
						let globalConfig = await import(`../../global.${env}.json`)
						window.location.replace(globalConfig.ssoUrl)
					}
				} else {
					next({
						name: 'Login',
						replace: true,
					})
				}
			}
		}

	})
}
else {
	const staticRouters = [
		{
			name: 'Login',
			path: '/login',
			component: () => import(/* webpackChunkName: "login" */ '../framework/Login/index.vue')
		},
		{
			name: 'Home',
			path: '/',
			component: () => import('../framework/Container/App.vue'),
			children: [
				// 某些不在后端存储，但需要打开的页面路由
				{
					path: '/System/SystemManage/DisplayTemplate/TemplateDetail',
					component: () => import('../../appframe/System/SystemManage/DisplayTemplate/TemplateDetail/index.vue'),
					name: 'TemplateDetail'
				}
			]
		}
	]
	router = createRouter({
		history: createWebHashHistory(process.env.BASE_URL),
		routes: staticRouters
	})

	router.beforeEach(async (to, from, next) => {
		if (to.path === '/login') {
			next()
		} else {
			const sessionId = cache.getItem('SessionId')
			if (sessionId) {
				await routerAdd(router, to, from, next)
			} else {
				next({
					name: 'Login',
					replace: true
				})
			}
		}
	})
}
export default router
