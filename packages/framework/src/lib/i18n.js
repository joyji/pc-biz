// 国际化相关操作
import * as langAllData from '../lang'
import {cache} from '@amix/tools'

// 目前支持的语言类型
const langType = [{lang: 'zhCN', name: '简体中文'}, {lang: 'en', name: 'ENGLISH'}]

// 中线转驼峰
const toHump = (name) => name.replace(/-([\w+])/g, (all, letter) => letter.toUpperCase())

// 当前浏览器的默认的语言类型
const lang = toHump(window?.lang?.type || cache.getItem('lang') || navigator.language || navigator.browserLanguage)

// 所有的语言数据
const langData = langAllData[lang]

let currentLangData = null

// 获取当前的语言数据
const getCurrentLangData = () => {
	const type = window?.lang?.type || cache.getItem('lang') || lang
	return currentLangData || langAllData[type]
}
// 更新当前的语言数据
const updateLangData = (data) => {
	currentLangData = {
		...getCurrentLangData(),
		...data
	}
	return currentLangData
}

export {
	lang,
	langType,
	langAllData,
	langData,
	getCurrentLangData,
	updateLangData
}
