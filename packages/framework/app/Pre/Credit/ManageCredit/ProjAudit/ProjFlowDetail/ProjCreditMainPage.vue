<template>
    <component :is="_renderLayout"/>
</template>
  <script lang="jsx" setup>
  import {Fieldset} from "@amix/components"
  import {cache} from '@amix/tools'
  import BaseInfo from './BaseInfo.vue'
  import OtherInfo from './OtherInfo.vue'
  import PerformanceSharingInfo from './PerformanceSharingInfo.vue'
  import ProductDocumentList from './ProductDocumentList.vue'
  import CreditReviewInfo from './CreditReviewInfo.vue'
  import CreditReviewConclusionInfo from './CreditReviewConclusionInfo.vue'
  import GuarenteeInformationInfo from './GuarenteeInformationInfo.vue'
  import Collateral from './Collateral.vue'
  import CommercialConditionInfo from "./CommericalConditionInfoPages/CommercialConditionInfo.vue"
  import LeaseList from "./LeaseList.vue"
  import numeral from "numeral"
  import SupplierInfo from "./SupplierInfo.vue"
  import { nextTick, readonly } from "vue"
  import RiskExposureInfo from "./RiskExposureInfo.vue"
  import WeightedIncomeIndicators from "./WeightedIncomeIndicators.vue"
import { onUnmounted } from "vue"
  
  
  const props = defineProps({
    param:Object,
    readOnly:Boolean,
    showRisk:{
      type:Boolean,
      default:true
    },
    setComment:Function,
    getSubRegionComponent:Function
  })
  const {proxy} = getCurrentInstance()
  const _this = proxy
  let insThis = {}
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
    productId:null,
    lessorName:null,
    lessorId:null,
    actualControllerName:null,
    isShowPerformanceSharingInfo:false,
    showPerformance:false
  })
  onUnmounted(()=>{
    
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
    insThis.riskInfo.pushRisk(total.value());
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
    insThis.leaseList?.pushBizDirectionBig(value)
    insThis.supInfo?.pushBizDirectionBig(value)
  }

  const refreshProjAmt = (k,v)=>{
    let total = numeral(0);
    
    for (let key of Object.keys(state.projAmtList)){
      if(state.projAmtList[key]){
        total.add(state.projAmtList[key])
      }
    }
    insThis.baseInfoContent.setProjAmt(total.value());
    insThis.guarenteeList.setProjAmt(total.value(),state.projAmtList);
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
    if(insThis.commerCialInfo){
      insThis.commerCialInfo.autoRefreshPayment(value);
    }else{
      insThis.supInfo.autoRefreshPayment(value);
    }
  }

  const lessorNameOnChange = (lessorName,lessorId) => {
    console.log(lessorName)
    state.lessorName = lessorName
    state.lessorId = lessorId
  }

  const actualControllerNameOnChange = (actualControllerName) => {
    console.log(actualControllerName)
    state.actualControllerName = actualControllerName
  }

  const leaseListReady = () => {
    pushBizDirectionBig(state.bizDirectionBig)
 }
  const bizTypeOnChange = (bizType) => {
    state.bizType = bizType
    state.projAmtList = {};
    insThis.baseInfoContent.setProjAmt(null);
    insThis.guarenteeList.setProjAmt(null);
    refreshComm();
    if(insThis.leaseList){
      insThis.leaseList.pushBizType(bizType)
    }
    insThis.supInfo?.pushBizType(bizType)
    insThis.commerCialInfo?.pushBizType(bizType)
  }
  
  const refreshComm = () => {
    state.showSupply = (state.infoReady&&state.bizType)&&['DIRECT_LEASE_MOV_DOM','DIRECT_LEASE_MOV_EXT','DIRECT_LEASE_IMMOV','FORMAL_BACK_LEASE_INVOICE','FORMAL_BACK_LEASE_NON_INVOICE'].includes(state.bizType)
  }

  const tempSave = () => {
    let allPromise
    if(["manageCreditFlow1001","manageCreditFlow1002","manageCreditFlow1003","manageCreditFlow1030","manageCreditFlow1004","manageCreditFlow1005","manageCreditFlow1006","manageCreditFlow1007","manageCreditFlow1008","manageCreditFlow1009","manageCreditFlow1010"].contains(props.param.workflowTask.taskDefKey)
        || ["manageCreditFlow2001","manageCreditFlow2002","manageCreditFlow2003","manageCreditFlow2030","manageCreditFlow2004","manageCreditFlow2005","manageCreditFlow2006","manageCreditFlow2007","manageCreditFlow2008","manageCreditFlow2009","manageCreditFlow2010"].contains(props.param.workflowTask.taskDefKey)
        || ["manageCreditFlow3001","manageCreditFlow3002","manageCreditFlow3003","manageCreditFlow3030","manageCreditFlow3004","manageCreditFlow3005","manageCreditFlow3006","manageCreditFlow3007","manageCreditFlow3008","manageCreditFlow3009","manageCreditFlow3010"].contains(props.param.workflowTask.taskDefKey)) {
      if (["manageCreditFlow1001", "manageCreditFlow1002", "manageCreditFlow1003", "manageCreditFlow1030","manageCreditFlow1004", "manageCreditFlow1005", "manageCreditFlow1006","manageCreditFlow1008", "manageCreditFlow1010", "manageCreditFlow1017", "manageCreditFlow1018", "manageCreditFlow1019", "manageCreditFlow2001", "manageCreditFlow2002", "manageCreditFlow2003", "manageCreditFlow2030","manageCreditFlow2004", "manageCreditFlow2005", "manageCreditFlow2006","manageCreditFlow2008", "manageCreditFlow2010", "manageCreditFlow2017", "manageCreditFlow2018", "manageCreditFlow2019",
        "manageCreditFlow3001", "manageCreditFlow3002", "manageCreditFlow3003", "manageCreditFlow3030","manageCreditFlow3004", "manageCreditFlow3005", "manageCreditFlow3006","manageCreditFlow3008", "manageCreditFlow3010", "manageCreditFlow3017", "manageCreditFlow3018", "manageCreditFlow3019"].contains(props.param.workflowTask.taskDefKey)) {
        allPromise = [
          insThis.baseInfoContent.tempSaveBaseInfo(),
          insThis.performanceSharingInfo.tempSavePerformanceSharingInfo(),
          insThis.otherInfo.tempSaveOtherInfo(),
          insThis.riskInfo.getSave()
        ];
      } else {
        allPromise = [
          insThis.baseInfoContent.tempSaveBaseInfo(),
          insThis.otherInfo.tempSaveOtherInfo(),
          insThis.riskInfo.getSave()
        ];
      }
    } else {
      if (["manageCreditFlow1001", "manageCreditFlow1002", "manageCreditFlow1003", "manageCreditFlow1030","manageCreditFlow1004", "manageCreditFlow1005", "manageCreditFlow1006","manageCreditFlow1008", "manageCreditFlow1010", "manageCreditFlow1017", "manageCreditFlow1018", "manageCreditFlow1019", "manageCreditFlow2001", "manageCreditFlow2002", "manageCreditFlow2003", "manageCreditFlow2030","manageCreditFlow2004", "manageCreditFlow2005", "manageCreditFlow2006","manageCreditFlow2008", "manageCreditFlow2010", "manageCreditFlow2017", "manageCreditFlow2018", "manageCreditFlow2019",
        "manageCreditFlow3001", "manageCreditFlow3002", "manageCreditFlow3003", "manageCreditFlow3030","manageCreditFlow3004", "manageCreditFlow3005", "manageCreditFlow3006","manageCreditFlow3008", "manageCreditFlow3010", "manageCreditFlow3017", "manageCreditFlow3018", "manageCreditFlow3019"].contains(props.param.workflowTask.taskDefKey)) {
        allPromise = [
          insThis.baseInfoContent.tempSaveBaseInfo(),
          insThis.creditReviewInfo.tempSaveCreditReviewInfo(),
          insThis.creditReviewConclusionInfo.tempSaveCreditReviewConclusionInfo(),
          insThis.performanceSharingInfo.tempSavePerformanceSharingInfo(),
          insThis.otherInfo.tempSaveOtherInfo(),
          insThis.riskInfo.getSave()
        ];
      } else {
        allPromise = [
          insThis.baseInfoContent.tempSaveBaseInfo(),
          insThis.creditReviewInfo.tempSaveCreditReviewInfo(),
          insThis.creditReviewConclusionInfo.tempSaveCreditReviewConclusionInfo(),
          insThis.otherInfo.tempSaveOtherInfo(),
          insThis.riskInfo.getSave()
        ];
      }
    }

    if(state.showSupply){
      let supInfo= insThis.supInfo.getSave();
      allPromise.push(supInfo);
    }else{
      let commercial = insThis.commerCialInfo.getSave();
      allPromise.push(commercial);
      let lease = insThis.leaseList.getSave();
      allPromise.push(lease);
    }

    _this.$openLoading()
    return new Promise((resovle,reject)=>{
        Promise.all(allPromise).then(r=>{
          insThis.riskInfo.getSave().then(r=>{
            refreshGuarList();
            resovle()
            _this.$Message.success('保存成功')
            _this.$closeLoading()
          })
    }).catch(e=>{
      reject(e)
      _this.$Message.error(e.message||'保存失败')

      _this.$closeLoading()
    })
  })
    
  }
  const beforeSubmit = () => {
    let allPromise
    if(["manageCreditFlow1001","manageCreditFlow1002","manageCreditFlow1003","manageCreditFlow1030","manageCreditFlow1004","manageCreditFlow1005","manageCreditFlow1006","manageCreditFlow1007","manageCreditFlow1008","manageCreditFlow1009","manageCreditFlow1010"].contains(props.param.workflowTask.taskDefKey)
    || ["manageCreditFlow2001","manageCreditFlow2002","manageCreditFlow2003","manageCreditFlow2030","manageCreditFlow2004","manageCreditFlow2005","manageCreditFlow2006","manageCreditFlow2007","manageCreditFlow2008","manageCreditFlow2009","manageCreditFlow2010"].contains(props.param.workflowTask.taskDefKey)
    || ["manageCreditFlow3001","manageCreditFlow3002","manageCreditFlow3003","manageCreditFlow3030","manageCreditFlow3004","manageCreditFlow3005","manageCreditFlow3006","manageCreditFlow3007","manageCreditFlow3008","manageCreditFlow3009","manageCreditFlow3010"].contains(props.param.workflowTask.taskDefKey)) {
      if (["manageCreditFlow1007","manageCreditFlow2007"].contains(props.param.workflowTask.taskDefKey))  {
        allPromise = [
          insThis.baseInfoContent.beforeSubmit(),
        ];
      } else if (["manageCreditFlow1001", "manageCreditFlow1002", "manageCreditFlow1003", "manageCreditFlow1030","manageCreditFlow1004", "manageCreditFlow1005", "manageCreditFlow1006","manageCreditFlow1008", "manageCreditFlow1010", "manageCreditFlow1017", "manageCreditFlow1018", "manageCreditFlow1019", "manageCreditFlow2001", "manageCreditFlow2002", "manageCreditFlow2003", "manageCreditFlow2030","manageCreditFlow2004", "manageCreditFlow2005", "manageCreditFlow2006","manageCreditFlow2008", "manageCreditFlow2010", "manageCreditFlow2017", "manageCreditFlow2018", "manageCreditFlow2019",
        "manageCreditFlow3001", "manageCreditFlow3002", "manageCreditFlow3003", "manageCreditFlow3030","manageCreditFlow3004", "manageCreditFlow3005", "manageCreditFlow3006","manageCreditFlow3008", "manageCreditFlow3010", "manageCreditFlow3017", "manageCreditFlow3018", "manageCreditFlow3019"].contains(props.param.workflowTask.taskDefKey)) {
        allPromise = [
          insThis.baseInfoContent.beforeSubmit(),
          insThis.performanceSharingInfo.beforeSubmit(),
          insThis.otherInfo.beforeSubmit(),
        ];
      } else {
        allPromise = [
          insThis.baseInfoContent.beforeSubmit(),
          insThis.otherInfo.beforeSubmit(),
        ];
      }
    } else {
      if (["manageCreditFlow1001", "manageCreditFlow1002", "manageCreditFlow1003", "manageCreditFlow1030","manageCreditFlow1004", "manageCreditFlow1005", "manageCreditFlow1006","manageCreditFlow1008", "manageCreditFlow1010", "manageCreditFlow1017", "manageCreditFlow1018", "manageCreditFlow1019","manageCreditFlow2001", "manageCreditFlow2002", "manageCreditFlow2003", "manageCreditFlow2030","manageCreditFlow2004", "manageCreditFlow2005", "manageCreditFlow2006","manageCreditFlow2008", "manageCreditFlow2010", "manageCreditFlow2017", "manageCreditFlow2018", "manageCreditFlow2019",
        "manageCreditFlow3001", "manageCreditFlow3002", "manageCreditFlow3003", "manageCreditFlow3030","manageCreditFlow3004", "manageCreditFlow3005", "manageCreditFlow3006","manageCreditFlow3008", "manageCreditFlow3010", "manageCreditFlow3017", "manageCreditFlow3018", "manageCreditFlow3019"].contains(props.param.workflowTask.taskDefKey)) {
        allPromise = [
          insThis.baseInfoContent.beforeSubmit(),
          insThis.creditReviewInfo.beforeSubmit(),
          insThis.creditReviewConclusionInfo.beforeSubmit(),
          insThis.performanceSharingInfo.beforeSubmit(),
          insThis.otherInfo.beforeSubmit(),
        ];
      } else {
        allPromise = [
          insThis.baseInfoContent.beforeSubmit(),
          insThis.creditReviewInfo.beforeSubmit(),
          insThis.creditReviewConclusionInfo.beforeSubmit(),
          insThis.otherInfo.beforeSubmit(),
        ];
      }
    }

    if(state.showSupply){
      let supInfo= insThis.supInfo.beforeSubmit();
      allPromise.push(supInfo);
    }

    if(insThis.commerCialInfo){
      //  提交不测算
      // let commercial = insThis.commerCialInfo.doCal();
      // allPromise.push(commercial);
      allPromise.push(insThis.commerCialInfo.beforeSubmit());
      let lease = insThis.leaseList.beforeSubmit();
      allPromise.push(lease);
    }
    _this.$openLoading()
    return new Promise((resovle,reject)=>{
      Promise.all(allPromise).then(r=>{
        insThis.riskInfo.beforeSubmit().then(r=>{
          refreshGuarList();
          resovle()
          _this.$closeLoading()
        })
      }).catch(e=>{
 
        reject(e)
        _this.$closeLoading()
      })
    })
    
  }

  const refreshGuarList = ()=>{
    insThis.guarenteeList.refresh();
  }

  const refreshSupInfo = ()=>{
    insThis.supInfo?.refresh();
  }

  const refreshProductDocumentList = ()=>{
    insThis.productDocumentList.tableRefresh()
  }

  const refreshRiskExposureInfo = ()=>{
    insThis.riskInfo.pushRisk()
  }

  const refreshWeightedIncomeIndicators= () => {
    insThis?.weightedIncomeIndicatorsList?.refreshWeightedIncomeIndicators();
  }

  const refreshCommercialConditionInfo = ()=>{
    if(insThis.commerCialInfo){
      insThis.commerCialInfo.refreshCalculateInfo(insThis.baseInfoContent.getBizirectionsmall(),insThis.baseInfoContent.getBizType());
    }else{
      insThis.supInfo.refreshCalculateInfo(insThis.baseInfoContent.getBizirectionsmall(),insThis.baseInfoContent.getBizType());
    }
  }

  const saveBaseInfo = (successCb,failCb,param) => {
    insThis.baseInfoContent.beforeSubmit(successCb,failCb,param)
  }
  const refreshBaseInfo = () =>{
   return insThis.baseInfoContent.refresh()
  }
  const updatePerformanceSharingInfoProjAssistinfo = (projAssistId,projAssistName,departmentAssistId,departmentAssistName) =>{
    return insThis?.performanceSharingInfo?.updatePerformanceSharingInfoProjAssistinfo(projAssistId,projAssistName,departmentAssistId,departmentAssistName)
  }
  const clearPerformanceSharingInfoProjAssistinfo = () =>{
    return insThis?.performanceSharingInfo?.clearPerformanceSharingInfoProjAssistinfo()
  }
  const updateOtherInfoProjAssist = (projAssistId,projAssistName) =>{
    return insThis?.otherInfo?.updateOtherInfoProjAssist(projAssistId,projAssistName)
  }
  const clearOtherInfoProjAssist = () =>{
    return insThis?.otherInfo?.clearOtherInfoProjAssist()
  }
  //根据权限或接口判断是否展示业绩分成信息
  const initPerformanceState=()=>{
    if (!props.param?.workflowTask?.taskDefKey || !props.showRisk ){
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
    else if(props.param.workType === 'finish' || ["manageCreditFlowXXXX"].contains(props.param.workflowTask.taskDefKey)){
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
      let hasRoles = roles.filter(item => ['R0205', 'R0203', 'R0302','R0202', 'R0201', 'R0105','R0101', 'R0107', 'R0508','R0507', 'R0506', 'R0505'].includes(item.code)).length
      if (hasRoles > 0){
        return true;
      }
    }else{
      let hasRoles = roles.filter(item => ['R0101', 'R0105', 'R0107','R0508','R0507','R0506','R0505'].includes(item.code)).length;
      await _this.$rest.get('/pre/weightedIncomeIndicators/isPerformanceSharingInfoShowInfo/' + props.param.projManageId + '/apply')
          .then(res => {
            if (res.data) {
              state.isShowPerformanceSharingInfo = true;
            }
          })
          .catch(error => {
            // 处理异常
            console.log('ProjCreditMainPage error:' + error)
          })

      if (state.isShowPerformanceSharingInfo || hasRoles >0 ) {
        return true;
      }
    }
    return false;
  }


  //加权页面展示
  const isShowWeightedInfo =   () => {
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
    }else if (props.param.workType === 'finish' || ["manageCreditFlowXXXX"].contains(props.param?.workflowTask?.taskDefKey)){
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
                ref={instance => insThis.baseInfoContent = instance}
                param = {{ ...props.param,projManageId : props.param.projManageId,readonly:state.readOnly,pushBizDirectionBig:pushBizDirectionBig}}
                bizTypeOnChange={bizTypeOnChange}
                productIdOnChange={productIdOnChange}
                baseInfoFormReady={baseInfoFormReady}
                lessorNameOnChange={lessorNameOnChange}
                actualControllerNameOnChange={actualControllerNameOnChange}
                baseInfoDataReady={baseInfoDataReady}
                getSubRegionComponent={props.getSubRegionComponent}
                reading={state.readOnly}
                refreshProductDocumentList={refreshProductDocumentList}
                refreshRiskExposureInfo={refreshRiskExposureInfo}
                refreshCommercialConditionInfo={refreshCommercialConditionInfo}
                setComment={props.setComment}
                />
          </Fieldset>
        {props.showRisk &&
          <Fieldset legend={'风险敞口信息'}  >
            <RiskExposureInfo
              ref={instance => insThis.riskInfo = instance}
              reading={state.readOnly}
              leaseListReady={leaseListReady}
              param={{...props.param,
                projManageId: props.param.projManageId,
                refreshGuarList:refreshGuarList,
              }}
            />
          </Fieldset>
        }
          {props.showRisk && isShowWeightedInfo() ?
              <Fieldset legend={'收益指标加权'}  >
                <WeightedIncomeIndicators
                    ref={instance => insThis.weightedIncomeIndicatorsList = instance}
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
            ref={instance => insThis.supInfo = instance}
            reading={state.readOnly}
            getSubRegionComponent={props.getSubRegionComponent}
            param = {{
              ...props.param,
              projManageId : props.param.projManageId,
              productId: state.productId,
              bizType : state.bizType,
              pushProjRisk:pushProjRisk,
              saveBaseInfo:saveBaseInfo,
              bizDirectionBig:state.bizDirectionBig,
              pushProjAmt:pushProjAmt,
              leaseListReady:leaseListReady,
              lesseeId: state.lesseeId,
              refreshGuarList:refreshGuarList,
              refreshBaseInfo:refreshBaseInfo,
                 }}
            refreshProductDocumentList={refreshProductDocumentList}
            refreshWeightedIncomeIndicators={refreshWeightedIncomeIndicators}
            />
          </Fieldset>
          </>
          : <>
          {state.infoReady&&
          <Fieldset legend={'租赁物信息'} >
            <LeaseList 
            ref={instance => insThis.leaseList = instance}
            reading={state.readOnly}
            leaseListReady = {leaseListReady}
            param = {{
              ...props.param,
              projManageId : props.param.projManageId,
              relationType:'proj',
              relationId:props.param.projManageId,
              bizDirectionBig:state.bizDirectionBig,
              lesseeId: state.lesseeId,
              bizType : state.bizType,}}/>
          </Fieldset>}
          <Fieldset legend={'商务条件'} >
            <CommercialConditionInfo 
            ref={instance => insThis.commerCialInfo = instance}
            reading={state.readOnly}
            getSubRegionComponent={props.getSubRegionComponent}
            refreshWeightedIncomeIndicators={refreshWeightedIncomeIndicators}
            param = {{
              ...props.param,
              projManageId : props.param.projManageId,
              bizType : state.bizType,
              relationType:'proj',
              saveBaseInfo:saveBaseInfo,
              relationId:props.param.projManageId,
              pushProjRisk:pushProjRisk,
              refreshBaseInfo:refreshBaseInfo,
              pushProjAmt:pushProjAmt}}/>
          </Fieldset>
          </>:''
        }
          <Fieldset legend={'担保信息'} >
            <GuarenteeInformationInfo 
            ref={instance => insThis.guarenteeList = instance}
            param = {{
              ...props.param,
              projManageId : props.param.projManageId,
              refreshSupInfo : refreshSupInfo,
              productId: state.productId,
              lessorName: state.lessorName,
              lessorId: state.lessorId,
              actualControllerName: state.actualControllerName,
              bizType:state.bizType}}
            reading={state.readOnly}
            refreshProductDocumentList={refreshProductDocumentList}
            getSubRegionComponent={props.getSubRegionComponent}
            />
          </Fieldset>

          <Fieldset legend={'抵质押物信息'} >
            <Collateral 
            ref={instance => insThis.collateral = instance}
            param = {{ ...props.param,projManageId : props.param.projManageId,readonly:state.readOnly}}
            reading={state.readOnly} />
          </Fieldset>

          <Fieldset legend={'文件资料'} >
            <ProductDocumentList
                ref={instance => insThis.productDocumentList = instance}
                param = {{ ...props.param,projManageId : props.param.projManageId,readonly:state.readOnly,}}
                reading={state.readOnly} />
          </Fieldset>

          {!props.param?.workflowTask?.taskDefKey ? null : (["manageCreditFlow1001","manageCreditFlow1002","manageCreditFlow1003","manageCreditFlow1030","manageCreditFlow1004","manageCreditFlow1005","manageCreditFlow1006","manageCreditFlow1007","manageCreditFlow1008","manageCreditFlow1009","manageCreditFlow1010"].contains(props.param.workflowTask.taskDefKey)
              || ["manageCreditFlow2001","manageCreditFlow2002","manageCreditFlow2003","manageCreditFlow2030","manageCreditFlow2004","manageCreditFlow2005","manageCreditFlow2006","manageCreditFlow2007","manageCreditFlow2008","manageCreditFlow2009","manageCreditFlow1010"].contains(props.param.workflowTask.taskDefKey)
              || ["manageCreditFlow3001","manageCreditFlow3002","manageCreditFlow3003","manageCreditFlow3030","manageCreditFlow3004","manageCreditFlow3005","manageCreditFlow3006","manageCreditFlow3008","manageCreditFlow3009","manageCreditFlow3010"].contains(props.param.workflowTask.taskDefKey))? null :
          <Fieldset legend={'信审信息'} >
            <CreditReviewInfo 
                ref={instance => insThis.creditReviewInfo = instance}
                param = {{ ...props.param,projManageId : props.param.projManageId,readonly:state.readOnly,}}
                taskDefKey={props.param.workflowTask.taskDefKey}
                reading={((props.param.workflowTask.taskDefKey==='manageCreditFlow1011' || props.param.workflowTask.taskDefKey==='manageCreditFlow2011'|| props.param.workflowTask.taskDefKey==='manageCreditFlow3011') && !props.param.workflowTask.finishTime && (props.param.workflowTask?.assignee === _this.$cache.getUser().id || props.param.workflowTask?.owner === _this.$cache.getUser().id ))?false:state.readOnly} />
          </Fieldset>}

          {(!props.param?.workflowTask?.taskDefKey || !props.showRisk) ? null : (["manageCreditFlow1001","manageCreditFlow1002","manageCreditFlow1003","manageCreditFlow1030","manageCreditFlow1004","manageCreditFlow1005","manageCreditFlow1006","manageCreditFlow1007","manageCreditFlow1008","manageCreditFlow1009","manageCreditFlow1010"].contains(props.param.workflowTask.taskDefKey)
              || ["manageCreditFlow2001","manageCreditFlow2002","manageCreditFlow2003","manageCreditFlow2030","manageCreditFlow2004","manageCreditFlow2005","manageCreditFlow2006","manageCreditFlow2007","manageCreditFlow2008","manageCreditFlow2009","manageCreditFlow2010"].contains(props.param.workflowTask.taskDefKey)
              || ["manageCreditFlow3001","manageCreditFlow3002","manageCreditFlow3003","manageCreditFlow3030","manageCreditFlow3004","manageCreditFlow3005","manageCreditFlow3006","manageCreditFlow3008","manageCreditFlow3009","manageCreditFlow3010"].contains(props.param.workflowTask.taskDefKey))? null :
          <Fieldset legend={'评审结论表'} >
            <CreditReviewConclusionInfo
                ref={instance => insThis.creditReviewConclusionInfo = instance}
                param = {{ ...props.param,projManageId : props.param.projManageId,readonly:state.readOnly}}
                taskDefKey={props.param.workflowTask.taskDefKey}
                reading={((props.param.workflowTask.taskDefKey==='manageCreditFlow1011' || props.param.workflowTask.taskDefKey==='manageCreditFlow2011'|| props.param.workflowTask.taskDefKey==='manageCreditFlow3011') &&!props.param.workflowTask.finishTime && (props.param.workflowTask?.assignee === _this.$cache.getUser().id || props.param.workflowTask?.owner === _this.$cache.getUser().id ))?false:state.readOnly} />
          </Fieldset>}
          {
           state.showPerformance &&  <Fieldset legend={'业绩分成'} >
            <PerformanceSharingInfo
                ref={instance => insThis.performanceSharingInfo = instance}
                param = {{ ...props.param,projManageId : props.param.projManageId}}
                reading={state.readOnly}
                updateOtherInfoProjAssist={updateOtherInfoProjAssist}
                clearOtherInfoProjAssist={clearOtherInfoProjAssist}
            />
          </Fieldset>
          }
          <Fieldset legend={'其他信息'} >
            <OtherInfo 
                ref={instance => insThis.otherInfo = instance}
                param = {{ ...props.param,projManageId : props.param.projManageId}}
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
  