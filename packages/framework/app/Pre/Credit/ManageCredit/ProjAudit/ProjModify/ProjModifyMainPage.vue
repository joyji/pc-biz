<template>
  <component :is="_renderLayout"/>
</template>
<script lang="jsx" setup>
import {Fieldset} from "@amix/components"
import {cache} from '@amix/tools'
import BaseInfo from './BaseInfo'
import OtherInfo from './OtherInfo'
import PerformanceSharingInfo from './PerformanceSharingInfo.vue'
import GuarenteeInformationInfo from './GuarenteeInformationInfo'
import Collateral from './Collateral'
import CommercialConditionInfo from "./CommericalConditionInfoPages/CommercialConditionInfo.vue"
import LeaseList from "./LeaseList.vue"
import ProductDocumentList from './ProductDocumentList.vue'
import CreditReviewInfo from './CreditReviewInfo.vue'
import CreditReviewConclusionInfo from './CreditReviewConclusionInfo.vue'
import numeral from "numeral"
import SupplierInfo from "./SupplierInfo.vue"
import { nextTick } from "vue"
import RiskExposureInfo from "./RiskExposureInfo.vue"
import WeightedIncomeIndicators from "./WeightedIncomeIndicators.vue"

const props = defineProps({
  param:Object,
  readOnly:Boolean,
  setComment:Function,
  getSubRegionComponent:Function
})
const {proxy} = getCurrentInstance()
const _this = proxy
const state = reactive({
  show: true,
  infoReady:false,
  readOnly:props.readOnly,
  // readOnly:true,
  showSupply:false,
  projAmtList:{},
  projRiskList:{},
  bizDirectionBig:null,
  lesseeId:null,
  lessorName:null,
  lessorId:null,
  actualControllerName:null,
  productId:null,
  isShowPerformanceSharingInfo:false,
  showPerformance:false
})

const pushProjRisk = (k,v)=>{
  state.projRiskList[k] = v;
  if(state.readOnly){return;}
  nextTick(()=>{
    refreshProjRisk();
  })
}

const refreshProjRisk = ()=>{
  let total = numeral(0);
  
  for (let key of Object.keys(state.projRiskList)){
    if(state.projRiskList[key]){
      total.add(state.projRiskList[key])
    }
  }
  _this.riskInfo.pushRisk(total.value());
}

const pushProjAmt = (k,v)=>{
  state.projAmtList[k] = v;
  if(state.readOnly){return;}
  nextTick(()=>{
    refreshProjAmt();
  })
}

const pushBizDirectionBig = (value) =>{
  state.bizDirectionBig = value
  _this.leaseList?.pushBizDirectionBig(value)
  _this.supInfo?.pushBizDirectionBig(value)
}

const refreshProjAmt = (k,v)=>{
  let total = numeral(0);
  
  for (let key of Object.keys(state.projAmtList)){
    if(state.projAmtList[key]){
      total.add(state.projAmtList[key])
    }
  }
  _this.baseInfoContent.setProjAmt(total.value());
  _this.guarenteeList.setProjAmt(total.value(),state.projAmtList);
}

const baseInfoFormReady = (voInfo) => {
  state.infoReady=true;
}
const baseInfoDataReady = (baseInfo) => {
  state.bizType = baseInfo.getValue("bizType")
  state.lesseeId = baseInfo.getValue("lesseeId")
  state.productId = baseInfo.getValue("productId")
  refreshComm();
}

const productIdOnChange = (productId) => {
  console.log(productId)
  state.productId = productId;
  autoRefreshPayment(productId);
  refreshWeightedIncomeIndicators();
}

const autoRefreshPayment = (value) => {
  if(_this.commerCialInfo){
    _this.commerCialInfo.autoRefreshPayment(value);
  }else{
    _this.supInfo.autoRefreshPayment(value);
  }
}

const leaseListReady = () => {
  pushBizDirectionBig(state.bizDirectionBig)
}
const bizTypeOnChange = (bizType) => {
  state.bizType = bizType
  state.projAmtList = {};
  _this.baseInfoContent.setProjAmt(null);
  _this.guarenteeList.setProjAmt(null);
  refreshComm();
  if(_this.leaseList){
    _this.leaseList.pushBizType(bizType)
  }
  _this.supInfo?.pushBizType(bizType)
  _this.commerCialInfo?.pushBizType(bizType)
}

const refreshComm = () => {
  state.showSupply = (state.infoReady&&state.bizType)&&['DIRECT_LEASE_MOV_DOM','DIRECT_LEASE_MOV_EXT','DIRECT_LEASE_IMMOV','FORMAL_BACK_LEASE_INVOICE','FORMAL_BACK_LEASE_NON_INVOICE'].includes(state.bizType)
}

const refreshProductDocumentList = ()=>{
  _this.productDocumentList.tableRefresh()
}

const lessorNameOnChange = (lessorName,lessorId) => {
  console.log(lessorName)
  state.lessorName = lessorName
  state.lessorId = lessorId
}

const refreshWeightedIncomeIndicators= () => {
  _this?.weightedIncomeIndicatorsList?.refreshWeightedIncomeIndicators();
}

const tempSave = () => {
  let allPromise
  if(["ManageCreditModify2001","ManageCreditModify2002","ManageCreditModify2003","ManageCreditModify2030","ManageCreditModify2004","ManageCreditModify2005","ManageCreditModify2006","ManageCreditModify2007","ManageCreditModify2008","ManageCreditModify2009","ManageCreditModify2010","ManageCreditModify1001","ManageCreditModify1002","ManageCreditModify1003","ManageCreditModify1030","ManageCreditModify1004","ManageCreditModify1005","ManageCreditModify1006","ManageCreditModify1007","ManageCreditModify1008","ManageCreditModify1009","ManageCreditModify1010",
    "ManageCreditModify3001","ManageCreditModify3002","ManageCreditModify3003","ManageCreditModify3030","ManageCreditModify3004","ManageCreditModify3005","ManageCreditModify3006","ManageCreditModify3008","ManageCreditModify3009","ManageCreditModify3010"].contains(props.param.workflowTask.taskDefKey)) {
    if (["ManageCreditModify1001", "ManageCreditModify1002", "ManageCreditModify1003", "ManageCreditModify1030","ManageCreditModify1004", "ManageCreditModify1005", "ManageCreditModify1006","ManageCreditModify1008", "ManageCreditModify1010", "ManageCreditModify1017", "ManageCreditModify1018", "ManageCreditModify1019", "ManageCreditModify2001", "ManageCreditModify2002", "ManageCreditModify2003", "ManageCreditModify2030","ManageCreditModify2004", "ManageCreditModify2005", "ManageCreditModify2006","ManageCreditModify2008", "ManageCreditModify2010", "ManageCreditModify2017", "ManageCreditModify2018", "ManageCreditModify2019",
      "ManageCreditModify3001", "ManageCreditModify3002", "ManageCreditModify3003", "ManageCreditModify3030","ManageCreditModify3004", "ManageCreditModify3005", "ManageCreditModify3006","ManageCreditModify3008", "ManageCreditModify3010", "ManageCreditModify3017", "ManageCreditModify3018", "ManageCreditModify3019"].contains(props.param.workflowTask.taskDefKey)) {
      allPromise = [
        _this.baseInfoContent.tempSaveBaseInfo(),
        _this.performanceSharingInfo.tempSavePerformanceSharingInfo(),
        _this.otherInfo.tempSaveOtherInfo(),
      ];
    } else {
      allPromise = [
        _this.baseInfoContent.tempSaveBaseInfo(),
        _this.otherInfo.tempSaveOtherInfo(),
      ];
    }
  } else {
    if (["ManageCreditModify1001", "ManageCreditModify1002", "ManageCreditModify1003", "ManageCreditModify1030","ManageCreditModify1004", "ManageCreditModify1005", "ManageCreditModify1006","ManageCreditModify1008", "ManageCreditModify1010", "ManageCreditModify1017", "ManageCreditModify1018", "ManageCreditModify1019", "ManageCreditModify2001", "ManageCreditModify2002", "ManageCreditModify2003", "ManageCreditModify2030","ManageCreditModify2004", "ManageCreditModify2005", "ManageCreditModify2006","ManageCreditModify2008", "ManageCreditModify2010", "ManageCreditModify2017", "ManageCreditModify2018", "ManageCreditModify2019",
      "ManageCreditModify3001", "ManageCreditModify3002", "ManageCreditModify3003", "ManageCreditModify3030","ManageCreditModify3004", "ManageCreditModify3005", "ManageCreditModify3006","ManageCreditModify3008", "ManageCreditModify3010", "ManageCreditModify3017", "ManageCreditModify3018", "ManageCreditModify3019"].contains(props.param.workflowTask.taskDefKey)) {
      allPromise = [
        _this.baseInfoContent.tempSaveBaseInfo(),
        _this.creditReviewInfo.tempSaveCreditReviewInfo(),
        _this.creditReviewConclusionInfo.tempSaveCreditReviewConclusionInfo(),
        _this.performanceSharingInfo.tempSavePerformanceSharingInfo(),
        _this.otherInfo.tempSaveOtherInfo(),
      ];
    } else {
      allPromise = [
        _this.baseInfoContent.tempSaveBaseInfo(),
        _this.creditReviewInfo.tempSaveCreditReviewInfo(),
        _this.creditReviewConclusionInfo.tempSaveCreditReviewConclusionInfo(),
        _this.otherInfo.tempSaveOtherInfo(),
      ];
    }
  }

  if(state.showSupply){
    let supInfo= _this.supInfo.getSave();
    allPromise.push(supInfo);
  }else{
    let commercial = _this.commerCialInfo.getSave();
    allPromise.push(commercial);
    let lease = _this.leaseList.getSave();
    allPromise.push(lease);
  }

  _this.$openLoading()
  return new Promise((resovle,reject)=>{
      Promise.all(allPromise).then(r=>{
        _this.riskInfo.getSave().then(r=>{
          refreshGuarList()
          resovle()
          _this.$Message.success('保存成功')
          _this.$closeLoading()
        })
  }).catch(e=>{
    reject(e)
    _this.$closeLoading()
    _this.$Message.error(e.message||'保存失败')
  })
})
  
}
const beforeSubmit = () => {
  let allPromise;
  if(["ManageCreditModify1001","ManageCreditModify1002","ManageCreditModify1003","ManageCreditModify1030","ManageCreditModify1004","ManageCreditModify1005","ManageCreditModify1006","ManageCreditModify1007","ManageCreditModify1008","ManageCreditModify1009","ManageCreditModify1010"].contains(props.param.workflowTask.taskDefKey)
      || ["ManageCreditModify2001","ManageCreditModify2002","ManageCreditModify2003","ManageCreditModify2030","ManageCreditModify2004","ManageCreditModify2005","ManageCreditModify2006","ManageCreditModify2007","ManageCreditModify2008","ManageCreditModify2009","ManageCreditModify2010"].contains(props.param.workflowTask.taskDefKey)
      || ["ManageCreditModify3001","ManageCreditModify3002","ManageCreditModify3003","ManageCreditModify3030","ManageCreditModify3004","ManageCreditModify3005","ManageCreditModify3006","ManageCreditModify3008","ManageCreditModify3009","ManageCreditModify3010"].contains(props.param.workflowTask.taskDefKey)) {
    if (["ManageCreditModify1007","ManageCreditModify2007"].contains(props.param.workflowTask.taskDefKey))  {
      allPromise = [
        _this.baseInfoContent.beforeSubmit(),
      ];
    } else if (["ManageCreditModify1001", "ManageCreditModify1002", "ManageCreditModify1003", "ManageCreditModify1030","ManageCreditModify1004", "ManageCreditModify1005", "ManageCreditModify1006","ManageCreditModify1008", "ManageCreditModify1010", "ManageCreditModify1017", "ManageCreditModify1018", "ManageCreditModify1019", "ManageCreditModify2001", "ManageCreditModify2002", "ManageCreditModify2003", "ManageCreditModify2030","ManageCreditModify2004", "ManageCreditModify2005", "ManageCreditModify2006","ManageCreditModify2008", "ManageCreditModify2010", "ManageCreditModify2017", "ManageCreditModify2018", "ManageCreditModify2019",
      "ManageCreditModify3001", "ManageCreditModify3002", "ManageCreditModify3003", "ManageCreditModify3030","ManageCreditModify3004", "ManageCreditModify3005", "ManageCreditModify3006","ManageCreditModify3008", "ManageCreditModify3010", "ManageCreditModify3017", "ManageCreditModify3018", "ManageCreditModify3019"].contains(props.param.workflowTask.taskDefKey)) {
      allPromise = [
        _this.baseInfoContent.beforeSubmit(),
        _this.performanceSharingInfo.beforeSubmit(),
        _this.otherInfo.beforeSubmit(),
      ];
    } else {
      allPromise = [
        _this.baseInfoContent.beforeSubmit(),
        _this.otherInfo.beforeSubmit(),
      ];
    }
  } else {
    if (["ManageCreditModify1001", "ManageCreditModify1002", "ManageCreditModify1003", "ManageCreditModify1030","ManageCreditModify1004", "ManageCreditModify1005", "ManageCreditModify1006","ManageCreditModify1008", "ManageCreditModify1010", "ManageCreditModify1017", "ManageCreditModify1018", "ManageCreditModify1019", "ManageCreditModify2001", "ManageCreditModify2002", "ManageCreditModify2003", "ManageCreditModify2030","ManageCreditModify2004", "ManageCreditModify2005", "ManageCreditModify2006","ManageCreditModify2008", "ManageCreditModify2010", "ManageCreditModify2017", "ManageCreditModify2018", "ManageCreditModify2019",
      "ManageCreditModify3001", "ManageCreditModify3002", "ManageCreditModify3003", "ManageCreditModify3030","ManageCreditModify3004", "ManageCreditModify3005", "ManageCreditModify3006","ManageCreditModify3008", "ManageCreditModify3010", "ManageCreditModify3017", "ManageCreditModify3018", "ManageCreditModify3019"].contains(props.param.workflowTask.taskDefKey)) {
      allPromise = [
        _this.baseInfoContent.beforeSubmit(),
        _this.creditReviewInfo.beforeSubmit(),
        _this.creditReviewConclusionInfo.beforeSubmit(),
        _this.performanceSharingInfo.beforeSubmit(),
        _this.otherInfo.beforeSubmit(),
      ];
    } else {
      allPromise = [
        _this.baseInfoContent.beforeSubmit(),
        _this.creditReviewInfo.beforeSubmit(),
        _this.creditReviewConclusionInfo.beforeSubmit(),
        _this.otherInfo.beforeSubmit(),
      ];
    }
  }

  if(state.showSupply){
    let supInfo= _this.supInfo.beforeSubmit();
    allPromise=[...allPromise,supInfo];//supInfo仅返回一个promise
  }else{
    let commercial = _this.commerCialInfo.beforeSubmit();
    let lease = _this.leaseList.beforeSubmit();
    allPromise=[...allPromise,commercial,lease];//commercial仅返回一个promise,所以不需要...
  }
  _this.$openLoading()
   
  return new Promise((resovle,reject)=>{
    Promise.all(allPromise).then(r=>{
      _this.riskInfo.beforeSubmit().then(r=>{
        resovle()
        refreshGuarList()
        _this.$Message.success('保存成功')
        _this.$closeLoading()
      }).catch(e=>{
        reject(e)
        _this.$closeLoading()
      })
    }).catch(e=>{
      reject(e)
      _this.$closeLoading()
    })
  })  
}

const refreshRiskExposureInfo = ()=>{
  _this.riskInfo.pushRisk()
}

const saveBaseInfo = (successCb,failCb) => {
  _this.baseInfoContent.beforeSubmit(successCb,failCb)
}

const actualControllerNameOnChange = (actualControllerName) => {
  console.log(actualControllerName)
  state.actualControllerName = actualControllerName
}


const refreshGuarList = ()=>{
  _this.guarenteeList.refresh();
}
const refreshCommercialConditionInfo = ()=>{
  if(_this.commerCialInfo){
      _this.commerCialInfo.refreshCalculateInfo(_this.baseInfoContent.getBizirectionsmall(),_this.baseInfoContent.getBizType());
    }else{
      _this.supInfo.refreshCalculateInfo(_this.baseInfoContent.getBizirectionsmall(),_this.baseInfoContent.getBizType());
    }
  }

const refreshSupInfo = ()=>{
  _this.supInfo?.refresh();
}
const refreshBaseInfo = () =>{
  return _this.baseInfoContent.refresh()
}

const updatePerformanceSharingInfoProjAssistinfo = (projAssistId,projAssistName,departmentAssistId,departmentAssistName) =>{
  return _this?.performanceSharingInfo?.updatePerformanceSharingInfoProjAssistinfo(projAssistId,projAssistName,departmentAssistId,departmentAssistName)
}
const clearPerformanceSharingInfoProjAssistinfo = () =>{
  return _this?.performanceSharingInfo?.clearPerformanceSharingInfoProjAssistinfo()
}
const updateOtherInfoProjAssist = (projAssistId,projAssistName) =>{
  return _this?.otherInfo?.updateOtherInfoProjAssist(projAssistId,projAssistName)
}
const clearOtherInfoProjAssist = () =>{
  return _this?.otherInfo?.clearOtherInfoProjAssist()
}

  //根据权限或接口判断是否展示业绩分成信息
  const initPerformanceState=()=>{
    //{!props.param?.workflowTask?.taskDefKey ? null : isShowPerformanceSharingInfo() 
    if (!props.param?.workflowTask?.taskDefKey ){
      state.showPerformance=false;
    }  else{
      isShowPerformanceSharingInfo().then(res =>{
        state.showPerformance=res;
      }).catch(err=>{
        state.showPerformance=falase
      });
    }
  }


// 是否展示业绩分成
const isShowPerformanceSharingInfo = async () => {
  const roles = cache.getUser().roles;
  //先判断是不是草稿
  if(props.param.workflowTask?.workflowProc?.status === "presubmit"){
    if([ "manageCreditFlow1001","manageCreditFlow2001", "ManageCreditModify1001","ManageCreditModify2001", "manageCreditFlow3001","ManageCreditModify3001"].contains(props.param.workflowTask.taskDefKey)){
      return true;
    }
  }
  //判断是审批流程（从首页待办、已办进来）
  else if(props.param.workType === 'approval'){
    let hasRoles = roles.filter(item => ['R0101', 'R0105', 'R0107'].includes(item.code)).length;
    if ([
          "manageCreditFlow1001", "manageCreditFlow1002", "manageCreditFlow1003", "manageCreditFlow1030","manageCreditFlow1004", "manageCreditFlow1005", "manageCreditFlow1006","manageCreditFlow1008", "manageCreditFlow1010", "manageCreditFlow1017", "manageCreditFlow1018", "manageCreditFlow1019",
          "manageCreditFlow2001", "manageCreditFlow2002", "manageCreditFlow2003", "manageCreditFlow2030","manageCreditFlow2004", "manageCreditFlow2005", "manageCreditFlow2006","manageCreditFlow2008", "manageCreditFlow2010", "manageCreditFlow2017", "manageCreditFlow2018", "manageCreditFlow2019",
          "manageCreditFlow3001", "manageCreditFlow3002", "manageCreditFlow3003", "manageCreditFlow3030","manageCreditFlow3004", "manageCreditFlow3005", "manageCreditFlow3006","manageCreditFlow3008", "manageCreditFlow3010", "manageCreditFlow3017", "manageCreditFlow3018", "manageCreditFlow3019",
          "ManageCreditModify1001", "ManageCreditModify1002", "ManageCreditModify1003", "ManageCreditModify1030","ManageCreditModify1004", "ManageCreditModify1005", "ManageCreditModify1006","ManageCreditModify1008", "ManageCreditModify1010", "ManageCreditModify1017", "ManageCreditModify1018", "ManageCreditModify1019",
          "ManageCreditModify2001", "ManageCreditModify2002", "ManageCreditModify2003", "ManageCreditModify2030","ManageCreditModify2004", "ManageCreditModify2005", "ManageCreditModify2006","ManageCreditModify2008", "ManageCreditModify2010", "ManageCreditModify2017", "ManageCreditModify2018", "ManageCreditModify2019",
          "ManageCreditModify3001", "ManageCreditModify3002", "ManageCreditModify3003", "ManageCreditModify3030","ManageCreditModify3004", "ManageCreditModify3005", "ManageCreditModify3006","ManageCreditModify3008", "ManageCreditModify3010", "ManageCreditModify3017", "ManageCreditModify3018", "ManageCreditModify3019"].contains(props.param.workflowTask.taskDefKey)
        || hasRoles > 0) {
      return true;
    }
  }
  //从项目台账列表进来
  else if(props.param.workType === 'finish' || ["manageCreditFlowXXXX"].contains(props.param.workflowTask.taskDefKey)){
    // R0205 业务支持,R0203 省区经理,R0302 产品经理,R0202 区域负责人,R0201 业务部负责人,R0105 业务方向分管领导（普惠）,
    //R0101 医疗科技总经理,R0107 国控租赁总经理,R0508 销售运营经理,R0507 数据运营经理,R0506 战略运营组负责人R0105,R0505 运营中心负责人
    let hasRoles = roles.filter(item => ['R0205', 'R0203', 'R0302','R0202', 'R0201', 'R0105','R0101', 'R0107', 'R0508','R0507', 'R0506', 'R0505'].includes(item.code)).length
    if (hasRoles > 0){
      return true;
    }
  }
  //相关流程等外部入口进来
  else{
      let hasRoles = roles.filter(item => ['R0101', 'R0105', 'R0107','R0508','R0507','R0506','R0505'].includes(item.code)).length;
      await _this.$rest.get('/pre/weightedIncomeIndicators/isPerformanceSharingInfoShowInfo/' + props.param.projManageId + '/change')
          .then(res => {
            if (res.data) {
              state.isShowPerformanceSharingInfo = true;
            }
          })
          .catch(error => {
            // 处理异常
            state.isShowPerformanceSharingInfo = false;
            console.log('isPerformanceSharingInfoShowInfo error:' + error)
          })

      if (state.isShowPerformanceSharingInfo || hasRoles >0 ) {
        return true;
    }
    }
  return false;
}

//加权页面展示
const isShowWeightedInfo = () => {
  let showPerformanceSharing = false;
  const roles = cache.getUser().roles;
  //先判断数据来源 项目授信-待提交、项目授信-审批中
  if(props.param.workType === 'approval'){
    let hasR0205 = roles.filter(item => ['R0205'].includes(item.code)).length;
    if ([
      "manageCreditFlow1001", "manageCreditFlow1002", "manageCreditFlow1003", "manageCreditFlow1030","manageCreditFlow1004", "manageCreditFlow1005", "manageCreditFlow1006","manageCreditFlow1008", "manageCreditFlow1010", "manageCreditFlow1017", "manageCreditFlow1018", "manageCreditFlow1019",
      "manageCreditFlow2001", "manageCreditFlow2002", "manageCreditFlow2003", "manageCreditFlow2030","manageCreditFlow2004", "manageCreditFlow2005", "manageCreditFlow2006","manageCreditFlow2008", "manageCreditFlow2010", "manageCreditFlow2017", "manageCreditFlow2018", "manageCreditFlow2019",
      "manageCreditFlow3001", "manageCreditFlow3002", "manageCreditFlow3003", "manageCreditFlow3030","manageCreditFlow3004", "manageCreditFlow3005", "manageCreditFlow3006","manageCreditFlow3008", "manageCreditFlow3010", "manageCreditFlow3017", "manageCreditFlow3018", "manageCreditFlow3019",
      "ManageCreditModify1001", "ManageCreditModify1002", "ManageCreditModify1003", "ManageCreditModify1030","ManageCreditModify1004", "ManageCreditModify1005", "ManageCreditModify1006","ManageCreditModify1008", "ManageCreditModify1010", "ManageCreditModify1017", "ManageCreditModify1018", "ManageCreditModify1019",
      "ManageCreditModify2001", "ManageCreditModify2002", "ManageCreditModify2003", "ManageCreditModify2030","ManageCreditModify2004", "ManageCreditModify2005", "ManageCreditModify2006","ManageCreditModify2008", "ManageCreditModify2010", "ManageCreditModify2017", "ManageCreditModify2018", "ManageCreditModify2019",
      "ManageCreditModify3001", "ManageCreditModify3002", "ManageCreditModify3003", "ManageCreditModify3030","ManageCreditModify3004", "ManageCreditModify3005", "ManageCreditModify3006","ManageCreditModify3008", "ManageCreditModify3010", "ManageCreditModify3017", "ManageCreditModify3018", "ManageCreditModify3019"].contains(props.param.workflowTask.taskDefKey)  && hasR0205 <= 0) {
      showPerformanceSharing = true;
    }
    if (!showPerformanceSharing){
      let hasRoles = roles.filter(item => ['R0101', 'R0109', 'R0107'].includes(item.code)).length
      if (hasRoles > 0){
        showPerformanceSharing = true;
      }
    }
    //项目授信-查看全部、项目台账
  }else if (props.param.workType === 'finish' || ["manageCreditFlowXXXX"].contains(props.param.workflowTask.taskDefKey)){
    // R0205 业务支持
    // R0203 省区经理
    // R0302 产品经理
    // R0202 区域负责人
    // R0201 业务部负责人
    // R0105 业务方向分管领导（普惠）
    // R0101 医疗科技总经理
    // R0107 国控租赁总经理
    // R0508 销售运营经理
    // R0507 数据运营经理
    // R0506 战略运营组负责人R0105
    // R0505 运营中心负责人
    let hasRoles = roles.filter(item => [ 'R0203', 'R0302','R0202', 'R0201', 'R0105','R0101', 'R0107', 'R0508','R0507', 'R0506', 'R0505'].includes(item.code)).length
    if (hasRoles > 0){
      showPerformanceSharing = true;
    }
    //通过相关流程访问 通过项目授信超链接访问
  }else {
    let hasRoles = roles.filter(item => [ 'R0508','R0507', 'R0506', 'R0505'].includes(item.code)).length
    if (hasRoles > 0){
      showPerformanceSharing = true;
    }
  }
  return showPerformanceSharing;
}

const _renderLayout = () => {
  initPerformanceState();
  return (
      <div>
        <Fieldset legend={'基本信息'}  >
          <BaseInfo 
              ref={instance => _this.baseInfoContent = instance}
              param = {{ ...props.param,projManageId : props.param.projManageId,readonly:state.readOnly,pushBizDirectionBig:pushBizDirectionBig}}
              bizTypeOnChange={bizTypeOnChange}
              baseInfoFormReady={baseInfoFormReady}
              baseInfoDataReady={baseInfoDataReady}
              productIdOnChange={productIdOnChange}
              lessorNameOnChange={lessorNameOnChange}
              actualControllerNameOnChange={actualControllerNameOnChange}
              getSubRegionComponent={props.getSubRegionComponent}
              refreshProductDocumentList={refreshProductDocumentList}
              refreshRiskExposureInfo={refreshRiskExposureInfo}
              reading={state.readOnly}
              refreshCommercialConditionInfo={refreshCommercialConditionInfo}
              setComment={props.setComment}

              />
        </Fieldset>
        
        <Fieldset legend={'风险敞口信息'}  >
          <RiskExposureInfo 
          ref={instance => _this.riskInfo = instance}
          reading={state.readOnly}
          leaseListReady = {leaseListReady}
          param = {{ ...props.param,
            projManageId : props.param.projManageId,
            refreshGuarList:refreshGuarList,
          }}
          />
        </Fieldset>

        { isShowWeightedInfo() ?
            <Fieldset legend={'收益指标加权'}  >
              <WeightedIncomeIndicators
                  ref={instance => _this.weightedIncomeIndicatorsList = instance}
                  reading={state.readOnly}
                  param={{...props.param,
                    projManageId: props.param.projManageId,
                  }}
              />
            </Fieldset> : null
        }

        {(state.infoReady&&state.bizType)?state.showSupply?<>
        <Fieldset legend={'供应商信息'} >
          <SupplierInfo 
          ref={instance => _this.supInfo = instance}
          reading={state.readOnly}
          getSubRegionComponent={props.getSubRegionComponent}
          refreshProductDocumentList={refreshProductDocumentList}
          refreshWeightedIncomeIndicators={refreshWeightedIncomeIndicators}
          param = {{
            ...props.param,
            projManageId : props.param.projManageId, 
            bizType : state.bizType,
            pushProjRisk:pushProjRisk,
            saveBaseInfo:saveBaseInfo,
            bizDirectionBig:state.bizDirectionBig,
            lesseeId:state.lesseeId,
            pushProjAmt:pushProjAmt,
            productId: state.productId,
            leaseListReady:leaseListReady,
            refreshGuarList:refreshGuarList,
            refreshBaseInfo:refreshBaseInfo,
               }}/>
        </Fieldset>
        </>
        : <>  
        <Fieldset legend={'租赁物信息'} >
          <LeaseList
          ref={instance => _this.leaseList = instance}
          reading={state.readOnly}
          leaseListReady = {leaseListReady}
          param = {{
            ...props.param,
            projManageId : props.param.projManageId,
            relationType:'proj',
            relationId:props.param.projManageId,
            lesseeId:state.lesseeId,
            bizDirectionBig:state.bizDirectionBig,
            bizType : state.bizType,}}/>
        </Fieldset>
        <Fieldset legend={'商务条件'} >
          <CommercialConditionInfo 
          ref={instance => _this.commerCialInfo = instance}
          reading={state.readOnly}
          getSubRegionComponent={props.getSubRegionComponent}
          refreshWeightedIncomeIndicators={refreshWeightedIncomeIndicators}
          param = {{ projManageId : props.param.projManageId,
            bizType : state.bizType,
            relationType:'proj',
            relationId:props.param.projManageId,
            saveBaseInfo:saveBaseInfo,
            bizDirectionBig:state.bizDirectionBig,
            pushProjRisk:pushProjRisk,
            refreshBaseInfo:refreshBaseInfo,
            pushProjAmt:pushProjAmt}}/>
        </Fieldset>
        </>:''
      }
        <Fieldset legend={'担保信息'} >
          {state.infoReady&&<GuarenteeInformationInfo
              ref={instance => _this.guarenteeList = instance}
              param={{
                projManageId: props.param.projManageId,
                refreshSupInfo: refreshSupInfo,
                lessorName: state.lessorName,
                lessorId: state.lessorId,
                actualControllerName: state.actualControllerName,
                bizType: state.bizType
              }}
              getSubRegionComponent={props.getSubRegionComponent}

              reading={state.readOnly}/>}
        </Fieldset>

        <Fieldset legend={'抵质押物信息'} >
          <Collateral 
          ref={instance => _this.collateral = instance}
          param = {{ projManageId : props.param.projManageId,readonly:state.readOnly}}
          reading={state.readOnly} />
        </Fieldset>
        <Fieldset legend={'文件资料'} >
          <ProductDocumentList
              ref={instance => _this.productDocumentList = instance}
              param = {{ projManageId : props.param.projManageId,readonly:state.readOnly,}}
              reading={state.readOnly} />
        </Fieldset>
        {!props.param?.workflowTask?.taskDefKey ? null : ["ManageCreditModify1001","ManageCreditModify1002","ManageCreditModify1003","ManageCreditModify1030","ManageCreditModify1004","ManageCreditModify1005","ManageCreditModify1006","ManageCreditModify1007","ManageCreditModify1008","ManageCreditModify1009","ManageCreditModify1010","ManageCreditModify2001","ManageCreditModify2002","ManageCreditModify2003","ManageCreditModify2030","ManageCreditModify2004","ManageCreditModify2005","ManageCreditModify2006","ManageCreditModify2007","ManageCreditModify2008","ManageCreditModify2009","ManageCreditModify2010",
          "ManageCreditModify3001","ManageCreditModify3002","ManageCreditModify3003","ManageCreditModify3030","ManageCreditModify3004","ManageCreditModify3005","ManageCreditModify3006","ManageCreditModify3007","ManageCreditModify3008","ManageCreditModify3009","ManageCreditModify3010"].contains(props.param.workflowTask.taskDefKey) ? null :
            <Fieldset legend={'信审信息'} >
              <CreditReviewInfo
                  ref={instance => _this.creditReviewInfo = instance}
                  param = {{ projManageId : props.param.projManageId,readonly:state.readOnly,}}
                  taskDefKey={props.param.workflowTask.taskDefKey}
                  reading={((props.param.workflowTask.taskDefKey==='ManageCreditModify1011'||props.param.workflowTask.taskDefKey==='ManageCreditModify2011'||props.param.workflowTask.taskDefKey==='ManageCreditModify3011') && !props.param.workflowTask.finishTime && (props.param.workflowTask?.assignee === _this.$cache.getUser().id || props.param.workflowTask?.owner === _this.$cache.getUser().id ))?false:state.readOnly} />
            </Fieldset>}
        {!props.param?.workflowTask?.taskDefKey ? null : ["ManageCreditModify1001","ManageCreditModify1002","ManageCreditModify1003","ManageCreditModify1030","ManageCreditModify1004","ManageCreditModify1005","ManageCreditModify1006","ManageCreditModify1007","ManageCreditModify1008","ManageCreditModify1009","ManageCreditModify1010","ManageCreditModify2001","ManageCreditModify2002","ManageCreditModify2003","ManageCreditModify2030","ManageCreditModify2004","ManageCreditModify2005","ManageCreditModify2006","ManageCreditModify2007","ManageCreditModify2008","ManageCreditModify2009","ManageCreditModify2010",
          "ManageCreditModify3001","ManageCreditModify3002","ManageCreditModify3003","ManageCreditModify3030","ManageCreditModify3004","ManageCreditModify3005","ManageCreditModify3006","ManageCreditModify3007","ManageCreditModify3008","ManageCreditModify3009","ManageCreditModify3010"].contains(props.param.workflowTask.taskDefKey) ? null :
            <Fieldset legend={'评审结论表'} >
              <CreditReviewConclusionInfo
                  ref={instance => _this.creditReviewConclusionInfo = instance}
                  param = {{ projManageId : props.param.projManageId,readonly:state.readOnly}}
                  taskDefKey={props.param.workflowTask.taskDefKey}
                  reading={((props.param.workflowTask.taskDefKey==='ManageCreditModify1011'||props.param.workflowTask.taskDefKey==='ManageCreditModify2011'||props.param.workflowTask.taskDefKey==='ManageCreditModify3011') && !props.param.workflowTask.finishTime && (props.param.workflowTask?.assignee === _this.$cache.getUser().id || props.param.workflowTask?.owner === _this.$cache.getUser().id ))?false:state.readOnly} />
            </Fieldset>}
        {state.showPerformance &&
            <Fieldset legend={'业绩分成'} >
              <PerformanceSharingInfo
                  ref={instance => _this.performanceSharingInfo = instance}
                  param = {{ ...props.param,projManageId : props.param.projManageId}}
                  reading={state.readOnly}
                  updateOtherInfoProjAssist={updateOtherInfoProjAssist}
                  clearOtherInfoProjAssist={clearOtherInfoProjAssist}
              />
            </Fieldset> 
          }
        <Fieldset legend={'其他信息'} >
          <OtherInfo 
              ref={instance => _this.otherInfo = instance}
              param = {{ projManageId : props.param.projManageId}}
              reading={state.readOnly}
              updatePerformanceSharingInfoProjAssistinfo={updatePerformanceSharingInfoProjAssistinfo}
              clearPerformanceSharingInfoProjAssistinfo={clearPerformanceSharingInfoProjAssistinfo}
          />
        </Fieldset>
      </div>
  )
}
defineExpose({
  tempSave,
  beforeSubmit
  })
</script>
<style lang="less">

</style>
