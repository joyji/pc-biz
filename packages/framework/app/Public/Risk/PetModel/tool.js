import dayjs from "dayjs";
import {cache} from '@amix/tools'
const GuarantorIdentityKey='petproject041';//担保人身份特征对应的指标ID
export const getOptions = (dataFormId,opts) => {
 if(dataFormId.indexOf(GuarantorIdentityKey)>-1) {
  return [{itemName:'兽医',itemNo:'01',disabled:true},{itemName:'实控人',itemNo:'02',disabled:true},{itemName:'股东',itemNo:'03',disabled:true},{itemName:'法代',itemNo:'04',disabled:true},{itemName:'其他',itemNo:'05',disabled:true}]
 }
 return JSON.parse(opts)
}

export const fmtIndexName = (dataDescribe) => {
    // if(dataDescribe && dataDescribe.endsWith("判断")){//以”判断“结尾的指标名字
    //   return dataDescribe.slice(0,-2);//从字符串开头，截取到”倒数第2个字符“
    // }
    return dataDescribe?.replace("判断","");
}

//检查左侧菜单对应的必填指标是否全部填写
export const checkIndexsStatus = (leftIndexs,showMsg) => {
    if(!leftIndexs?.value) return ;

    let emptyIndexs=[]
    leftIndexs.value.forEach(item=>{
      if(item.children && item.children.length>0){
        emptyIndexs= emptyIndexs.concat( item.children.filter(it=>it.handle.isRequired && (!it.handle.value || it.handle.value.length==0)));
      }
    })
    if(emptyIndexs.length>0){
      let indexNames=emptyIndexs.map(it=>it.label);
      let msgVode=indexNames.map((it,idx)=> {return (idx+1)+'.'+it+'必填\r\n'});   
      showMsg && showMsg(msgVode,true,'指标必填校验不通过：');
    }
    return emptyIndexs.length==0
}
//根据指标key获取指标信息
export const getIndexByKey = (leftIndexs,key) => {
    if(!leftIndexs?.value || !key) return null;
    let indexInfo=null;
    leftIndexs.value.forEach(module=>{
        if(indexInfo) return;
        indexInfo=module.children.find(index=>index.modelDataFormId==key)
    })
    return indexInfo;
}

//设置所有指标为只读/非只读
export const setAllIndexsReadonly = (leftIndexs,readonly) => {
    if(!leftIndexs?.value) return null;
    leftIndexs.value.forEach(module=>{
        if(module.children){ 
            module.children.map(index=>{return index.handle.disabled=readonly})
        }
    }) 
}

  //判断是否是发起岗
  export const isPromoter = (taskDefKey) => {
    if (["manageCreditFlow1001","manageCreditFlow2001","manageCreditFlow3001",'ManageCreditModify1001','ManageCreditModify2001','ManageCreditModify3001'].contains(taskDefKey)) {
      return true;
    }
    if(["manageCreditFlowXXXX"].contains(taskDefKey)){
        const roles = cache.getUser().roles;
        let isStandingFlag= false;
        if  (roles) {
            roles.forEach(function(item, index, array) {
                // R0205 业务支持
                // R0203 省区经理
                // R0302 产品渠道经理
                // R0202 省区经理
                if (item.code === 'R0205' || item.code === 'R0203' || item.code === 'R0302' || item.code === 'R0202'){
                    isStandingFlag = true
                }
            })
        }
        return isStandingFlag;
    }
    return false;
  }
  //判断是否是信审经办(项目授信/变更、投放的 06信审经理 和 16信审经理)
  export const isCreditor = (taskDefKey) => {
    if (["manageCreditFlow1011","manageCreditFlow1022","manageCreditFlow2011","manageCreditFlow2022","manageCreditFlow3011",'manageCreditFlow3022',
    "ManageCreditModify1011","ManageCreditModify1022", "ManageCreditModify2011","ManageCreditModify2022","ManageCreditModify3011","ManageCreditModify3022",
    'PayApplyFlow_06','PayApplyFlow_16'].contains(taskDefKey)) {
      return true;
    }
    return false;
  }
//可查看模型报告 R0406 信审审查&R0405 信审经理&R0403 信用审批室负责人& R0401 风控中心负责人&R0106 风控方向分管领导&R0602 国控租赁信审部长&R0601 国控租赁CRO
export const isCreditOther = (taskDefKey) => {
    if (["manageCreditFlow1001","manageCreditFlow1007","manageCreditFlow1011","manageCreditFlow1013","manageCreditFlow1014","manageCreditFlow1015","manageCreditFlow1016","manageCreditFlow1020","manageCreditFlow1021","manageCreditFlow1022","manageCreditFlow1024",
        "manageCreditFlow2001","manageCreditFlow2007","manageCreditFlow2011","manageCreditFlow2013","manageCreditFlow2014","manageCreditFlow2015","manageCreditFlow2016","manageCreditFlow2020","manageCreditFlow2021","manageCreditFlow2022","manageCreditFlow2024",
        "manageCreditFlow3001","manageCreditFlow3007","manageCreditFlow3011","manageCreditFlow3013","manageCreditFlow3014","manageCreditFlow3015","manageCreditFlow3016","manageCreditFlow3020","manageCreditFlow3021","manageCreditFlow3022","manageCreditFlow3024",
        "ManageCreditModify1001","ManageCreditModify1007","ManageCreditModify1011","ManageCreditModify1013","ManageCreditModify1014","ManageCreditModify1015","ManageCreditModify1016","ManageCreditModify1020","ManageCreditModify1021","ManageCreditModify1022","ManageCreditModify1024",
        "ManageCreditModify2001","ManageCreditModify2007","ManageCreditModify2011","ManageCreditModify2013","ManageCreditModify2014","ManageCreditModify2015","ManageCreditModify2016","ManageCreditModify2020","ManageCreditModify2021","ManageCreditModify2022","ManageCreditModify2024",
        "ManageCreditModify3001","ManageCreditModify3007","ManageCreditModify3011","ManageCreditModify3013","ManageCreditModify3014","ManageCreditModify3015","ManageCreditModify3016","ManageCreditModify3020","ManageCreditModify3021","ManageCreditModify3022","ManageCreditModify3024",
        "PayApplyFlow_04","PayApplyFlow_06","PayApplyFlow_07","PayApplyFlow_08","PayApplyFlow_09","PayApplyFlow_10","PayApplyFlow_14","PayApplyFlow_15","PayApplyFlow_16","PayApplyFlow_17"].contains(taskDefKey)) {
        return true;
    }
    if(["manageCreditFlowXXXX"].contains(taskDefKey)){
        const roles = cache.getUser().roles;
        let isStandingFlag= false;
        if  (roles) {
            roles.forEach(function(item, index, array) {
                // R0205 业务支持
                // R0203 省区经理
                // R0302 产品渠道经理
                // R0202 省区经理
                // R0406 信审审查
                // R0405 信审经理
                // R0403 信用审批室负责人
                // R0401 风控中心负责人
                // R0106 风控方向分管领导
                // R0602 国控租赁信审部长
                // R0601 国控租赁CRO
                if (item.code === 'R0205' || item.code === 'R0203' || item.code === 'R0302' || item.code === 'R0202' || item.code === 'R0406' || item.code === 'R0405' || item.code === 'R0403' || item.code === 'R0401' || item.code === 'R0106' || item.code === 'R0602' || item.code === 'R0601'){
                    isStandingFlag = true
                }
            })
        }
        return isStandingFlag;
    }
    return false;
}
// 校验手机号
export const checkPhone = (phone) => {
  const reg = /^1\d{10}$/;
  const match = new RegExp(reg);
  if (phone) {
    if (match.test(phone)) {
      return true;
    }
    return false;
  }
  return false
}

export const getDateStr = (value) => {
  if(!value || value==-1) return null;
  let result= dayjs(value.replace('年',"").replace('月',"").replace('日',"")).format("YYYY-MM-DD") ;
  return result=='Invalid Date' || !result ? null : result;
}
