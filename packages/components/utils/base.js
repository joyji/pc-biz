import { get } from "../src/rest"
/**
 * 取单个代码项树图
 * @param dictCode
 */
export const getDictTree = (dictCode, dictItem) => get(`${dictItem}/${dictCode}`,undefined,undefined,'config')

/**
 * 取单个代码项的树结构
 * @param dataFormId
 * @param elementCode
 * @param param
 */
export const getDictItemTree = (dataFormDictTree, dataFormId, elementCode, param) => get(`${dataFormDictTree}/${dataFormId}/${elementCode}/${param}`)

