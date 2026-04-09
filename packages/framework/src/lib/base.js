import {rest} from "@amix/components"
import config from './config'
import {lang} from './i18n'

const {get} = rest
/**
 * 获取当前登录用户的权限内的菜单数据，无层次结构，程序自行组装
 * 会话级控制不需要参数
 * @returns {*}
 */
export const getUserMenuList = () => get(config.webApi.userMenuList,{},{},'config')

/**
 * 获取当前登录用户的个性化信息
 * @returns {*}
 */
export const getUserBehaviors = () => get(config.webApi.userBehaviors,{},{},'config')

/**
 * 获取当前登录用户的权限信息
 * @returns {*}
 */
export const getUserPermissions = () => get(config.webApi.userPermissions,{},{},'config')

/**
 * 取所有的代码表集合
 * @param dictCode
 */
export const getDictList = () => get(config.webApi.dictList)
/**
 * 取单个代码项
 * @param dictCode
 */
export const getDictItem = (dictCode) => get(`${config.webApi.dictItem}/${dictCode}`)
/**
 * 取参数项树图
 * @param paramCode
 */
export const getParamItemsTree = (paramCode) => get(`${config.webApi.paramItemsTree}/${paramCode}`)

export const getI18nResource = () => get(`${config.webApi.i18n}?language=${lang}`)
