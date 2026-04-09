/*
 * @Author: rhuang
 * @Date: 2022-02-08 16:23:27
 * @LastEditTime: 2022-08-31 10:41:31
 * @LastEditors: rhuang
 * @Description:
 */
import profile from '../../profile'
import {cache} from '@amix/tools'

const getExpr = (expr, type, value) => {
	const reg = new RegExp(`((\\w|\\*)+)@${type}`)
	let tempExpr = expr.match(reg)?.[1] ?? ''
	if (tempExpr && expr.includes('*')) {
		tempExpr = 'crudi'
	}
	return new RegExp(`[${tempExpr}]+@${type}:${value}`, 'g')
}

export const getButtonPermissions = (permissions = [], dataformId, dataformOpeType, url) => {
	// rawPermissionExpr: *@menu:/D10/00/80 权限格式 crudi
	// 返回按钮的权限 boolean
	// 如果传入了dataformOpeType 则需要匹配dataform权限
	let type = ''
	const split = '@'
	if (dataformOpeType) {
		type = 'dataform'
		return permissions
			.some((p) => getExpr(p.rawPermissionExpr, type, dataformId)
				.test(`${dataformOpeType === '*' ? 'crudi' : dataformOpeType}${split}${type}:${dataformId}`))
	}
	if (url) {
		// 如果传入了rest权限 则需匹配rest权限
		type = 'rest'
		return permissions
			.some((p) => getExpr(p.rawPermissionExpr, type, url)
				.test(`crudi${split}${type}:${url}`))
	}
	if (profile.buttonPermissionType === 'increment' || !dataformId) {
		// 判断是增量还是全量的模式以及是否是dataform下的按钮
		// 如果是增量模式 如果按钮既未配置dataformType亦为配置url或者不是dataform内的按钮则返回true
		return true
	}
	return false
	// todo 菜单按钮权限暂时不考虑
}

export const getDataformPermissions = (permissions = [], dataformId) => {
	// 计算列表或者详情保存接口的请求头状态
	/*
	* 权限变量 1.更新 2.更新或者创建 3.创建 4.无权限
	* */
	const permission = permissions
		.filter((p) => p.permissionResource?.permissionResourceType === 'Dataform' &&
			p.rawPermissionExpr.endsWith(`:${dataformId}`))[0]
	if (!permission) {
		// 在没有权限信息的情况下 如果为增量模式则返回2 否则返回4
		if (profile.buttonPermissionType === 'increment') {
			return 2
		}
		return 4
	}
	const opt = permission.rawPermissionExpr.match(/((\w|\*)+)@dataform/)[1]
	if (!opt) {
		return 2
	}
	if (opt === 'c') {
		return 3
	}
	if ((opt.includes('*') || opt.includes('c'))) {
		return 2
	}
	return 1
}

/* export const getRestPermissions = (permissions = [], url) => {
  // rest请求暂时不区分具体操作，只区分是否拥有该权限
  return permissions
    .filter(p => p.permissionResource?.permissionResourceType === 'Rest'
      && p.rawPermissionExpr.endsWith(`:${url}`))[0];
}; */


export const getPermissions = (code)=>{
	  let permissions = cache.getCache('permissions')
	  let show = true;
	  if(!code){
		return true
	  }
	  try{
		show = permissions.filter(permission=>permission.permissionResource.permissionResourceType==='Page').some(item=>item.rawPermissionExpr.split('@')[0].split(',').includes(code))
	  }catch(e){
		console.log(e);
		
	  }
	 return show;
}