// eslint-disable-next-line import/extensions
import profile from '../../profile.json'

const defaultConfig = {
	baseUrl: 'http://127.0.0.1',
	webApi: {
		i18n: '/i18nManage/getResourceFromDB',
		dictList: '/dict/getAllDictList',
		dictItem: '/dict/getDictByCode',
		paramItemsTree: '/base/params/itemsTree',
		userMenuList: '/base/menu/userMenu',
		userBehaviors: '/auth/user/my/behaviors',
		userPermissions: '/auth/user/my/permissions',
		dataFormAdmin: '/devtool',
		dataFormMeta: '/dataform/meta',
		dataFormInvoke: '/dataform/invoke',
		dataFormDataOne: '/dataform/data/one',
		dataFormDataOneSave: '/dataform/save/one',
		dataFormDataOneValidate: '/dataform/validate/one',
		dataFormDataList: '/dataform/data/list',
		dataFormDataListSave: '/dataform/save/list',
		dataFormDataListValidate: '/dataform/validate/list',
		dataFormDataItemDelete: '/dataform/delete/one',
		dataFormDataListDelete: '/dataform/delete/list',
		dataFormDictTree: '/dataform/element-dict-tree',
		dataExcel: '/dataform/excel/data/list',
		asyncDataExcel: '/dataform/async/excel/data/list',
		autoDataExcel: '/dataform/auto/excel/data/list',
		multiSheetDataExcel: '/dataform/multiSheet/excel/data/list',
		devtoolDataform: '/devtool/dataform'
		// dataFormDataOne: '/dataform/data/one/{form}/{param}',
		// dataFormDataList: '/dataform/data/list/{form}/{param}/{sort}/{index:[]+}-{size:[]+}',
	},
	app_1: {
		name: '',
		logo: 'Logo', // amarsoft,amix,rober,pdman ,使用的roic的图标，省去了roic前缀
		owner: '',
		slogan: '欢迎使用&请登录'
	},
	app_2: {
		name: 'AMIX基金管理平台',
		logo: '',
		owner: 'AMIX公司&Copyright ©2000-2018 AMIX all rights reserved',
		slogan: '交易指南&使用说明&联系我们'
	},
	app_3: {
		name: '欢迎登录融资租赁业务系统-新小微',
		logo: '',
		owner: '',
		slogan: ''
	},
	brand: {
		banner: {
			logoText: 'Amix',
			logo: 'Logo'
		},
		quickCreateEnable: true, /* 顶部区域的快速创建按钮区 */
		messageSummaryEnable: true /* 顶部区域的消息提示区 */
	},
	loginDefault: 'app_1',
	labelAlign: 'right', /* left   right(默认)   spaceBetween(label左对齐，冒号右对齐) */
	valueNullHolder: '--',
	labelWidth: '142px',
	readingInfoUnderLine: true,
	tabType: 'line',
	surface: profile.surface
}

let config = {
	...defaultConfig,
	...profile
	// icons: defaultConfig.icons.concat(profile.icons || []),
}

try {
	config = {
		...config,
		baseUrl: baseUrl || profile.baseUrl,
		staticUrl,
		customPage
	}
} catch (error) {
	config = {
		...config,
		baseUrl: profile.baseUrl,
		staticUrl: '',
		customPage: ''
	}
}

export default config
