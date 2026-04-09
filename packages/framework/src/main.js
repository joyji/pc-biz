/*
 * @Author: xhan4
 * @Date: 2022-02-09 15:24:57
 * @LastEditTime: 2023-12-07 16:41:59
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
 */
import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import configApp from './configApp'
import { createPinia } from 'pinia'
import { I18N, AmixConfig } from '@amix/tools';
import profile from './../profile'
import * as langData from './lang';
import { addScript } from './utils/common'

const app = createApp(App);
app.use(router);
const pinia = createPinia()
app.use(pinia)
I18N.use(langData);// 注册国际化配置信息
AmixConfig.use(profile);// 注册全局配置信息
configApp(app)
app.mount('#app');
// addScript(`${profile.baseUrl}/office/pageoffice/static/pageoffice.js`)
