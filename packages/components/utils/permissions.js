import {cache} from '@amix/tools'
const getExpr = (expr, type, value) => {
  const reg = new RegExp(`((\\w|\\*)+)@${type}`)
  let tempExpr = expr.match(reg)?.[1] ?? ''
  if (tempExpr && expr.includes('*')) {
    tempExpr = 'crudi'
  }
  return new RegExp(`[${tempExpr}]+@${type}:${value}`, 'g')
}

export const getButtonPermissions = (permissions = [], code) => {
  if(permissions.length==0){
    permissions = cache.getCache('permissions')
  }
  let show = true;
  if(!code){
    return true
  }
  try{
    show = permissions.filter(permission=>permission.permissionResource.permissionResourceType==='Page').some(item=> item.rawPermissionExpr.split('@')[0].split(',').includes(code))
  }catch(e){
    console.log(e);
    
  }
 return show;
}

export const getDataformPermissions = (permissions = [], dataformId, buttonPermissionType) => {
  // 计算列表或者详情保存接口的请求头状态
  /*
  * 权限变量 1.更新 2.更新或者创建 3.创建 4.无权限
  * */
  const permission = permissions
    .filter((p) => p.permissionResource?.permissionResourceType === 'Dataform' &&
      p.rawPermissionExpr.endsWith(`:${dataformId}`))[0]
  if (!permission) {

    // 在没有权限信息的情况下 如果为增量模式则返回2 否则返回4
    if (buttonPermissionType === 'increment') {
      return 2
    }
    return 4
  }
  const opt = permission.rawPermissionExpr.match(/((\w|\*)+)@dataform/)[1]
  if (!opt) {
    return 2
  } if (opt === 'c') {
    return 3
  } if ((opt.includes('*') || opt.includes('c'))) {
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
