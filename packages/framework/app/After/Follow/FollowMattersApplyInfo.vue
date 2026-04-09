<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {Detector} from "@amix/components";
import FollowContractData from "./FollowContractData.vue";
import FollowMattersInfo from "./FollowMattersInfo.vue";
import ContractAcceptanceList from "./ContractAcceptanceList.vue";
import ContractAcceptanceInfo from "./ContractAcceptanceInfo.vue";
import FollowInvoiceList from "./FollowInvoiceList.vue";
import FollowSelectedtInvoiceList from "./FollowSelectedtInvoiceList.vue";
import FollowSelectedtInvoiceInfo from "./FollowSelectedtInvoiceInfo.vue";
import FollowInvoiceConfirmInfo from "./FollowInvoiceConfirmInfo.vue";
import FollowLicenseInfo from "./FollowLicenseInfo.vue";

let _this  = getCurrentInstance().proxy
import { reactive } from "vue";
import ZDAndHFReportList from "../../Public/Risk/ZDAndHFReportList.vue";

const props = defineProps(['param','readOnly','getSubRegionComponent'])
const state = reactive({
  showAcceptance:false,
  showInvoice:false,
  showLicense:false,
  confirmVisible:false,
  showContract:false,
  showZDAndHFReportList:false,
  showSelectInvoice:false,
  showSupply:false,
  showSupplybizType:false
})

const followMattersInfoRef = ref('')
const contractAcceptanceInfoRef=ref('');
const followInvoiceListRef=ref('');
const followSelectedtInvoiceInfoRef=ref('');
const followSelectedtInvoiceListRef=ref('');
const followInvoiceConfirmInfoRef=ref('');
const followLicenseInfoRef = ref('')

onMounted(() => {
  refreshFollowInvoiceConfirmInfo();
})

const getLesseeName= () => {
  return followMattersInfoRef.value.getData().custName
}

const saveData = ()=>{
  return new Promise((resolve,reject)=>{
    _this.$rest.post('/follow/tryLock',{
      contractId:props.param.contractId}
    ).then(res=>{
      if(res.code='00000000' && res.data){
        let promiseList = [];
        if(followMattersInfoRef.value){
          promiseList.push(followMattersInfoRef.value.saveData())
        }
        if(contractAcceptanceInfoRef.value){
          promiseList.push(contractAcceptanceInfoRef.value.saveData())
        }
        if(followInvoiceConfirmInfoRef.value){
          promiseList.push(followInvoiceConfirmInfoRef.value.saveData())
        }
        if(followLicenseInfoRef.value){
          promiseList.push(followLicenseInfoRef.value.saveData())
        }
        Promise.allSettled(
            promiseList
        ).then(res=>{
          if(res.some(i=>i.status==='rejected')){
            _this.$rest.post('/follow/unLock',{
              contractId:props.param.contractId}
            ).then(()=>{
              const data = res.filter(item => item.status === 'rejected');
              reject(data[0].reason)
            })
          }else{
            _this.$rest.post('/follow/unLock',{
              contractId:props.param.contractId}
            ).then(()=>{
              resolve()
            })
          }
        })
      } else {
        _this.$Message.error('操作异常，请稍后重试');
      }
    })
  })
}

const saveWithoutValidate = ()=>{
  return new Promise((resolve,reject)=>{
    _this.$rest.post('/follow/tryLock',{
      contractId:props.param.contractId}
    ).then(res=>{
      if(res.code='00000000' && res.data){
        let promiseList = [];
        if(followMattersInfoRef.value){
          promiseList.push(followMattersInfoRef.value.saveWithoutValidate())
        }
        if(contractAcceptanceInfoRef.value){
          promiseList.push(contractAcceptanceInfoRef.value.saveWithoutValidate())
        }
        if(followInvoiceConfirmInfoRef.value){
          promiseList.push(followInvoiceConfirmInfoRef.value.saveWithoutValidate())
        }
        if(followLicenseInfoRef.value){
          promiseList.push(followLicenseInfoRef.value.saveWithoutValidate())
        }
        Promise.allSettled(
            promiseList
        ).then(res=>{
          if(res.some(i=>i.status==='rejected')){
            _this.$rest.post('/follow/unLock',{
              contractId:props.param.contractId}
            ).then(()=>{
              const data = res.filter(item => item.status === 'rejected');
              reject(data[0].reason)
            })
          }else{
            _this.$rest.post('/follow/unLock',{
              contractId:props.param.contractId}
            ).then(()=>{
              resolve()
            })
          }
        })
      } else {
        _this.$Message.error('操作异常，请稍后重试');
      }
    })
  })
}
const fileRefresh = () =>{
  props.getSubRegionComponent&&props.getSubRegionComponent('followMattersDocList')&&props.getSubRegionComponent('followMattersDocList').refresh&&props.getSubRegionComponent('followMattersDocList').refresh()
}
//验收详情组件引用
const handleUpadate = () => {
  contractAcceptanceInfoRef.value && contractAcceptanceInfoRef.value.refreshDetailInfo();
}

const refreshInvoiceList = () => {
  followInvoiceListRef.value && followInvoiceListRef.value.refreshInvoiceList();
  followSelectedtInvoiceInfoRef.value && followSelectedtInvoiceInfoRef.value.refreshSelectedtInvoiceInfo();
  refreshFollowInvoiceConfirmInfo();
}

const refreshSelectedtInvoiceList = () => {
  followSelectedtInvoiceListRef.value && followSelectedtInvoiceListRef.value.refreshSelectedtInvoiceList();
  followSelectedtInvoiceInfoRef.value && followSelectedtInvoiceInfoRef.value.refreshSelectedtInvoiceInfo();
  refreshFollowInvoiceConfirmInfo();
}

const refreshFollowInvoiceConfirmInfo = () => {
  _this.$rest.post('/follow/queryInvoiceConfirmVisible',{
    followId:props.param.followId,
    contractId:props.param.contractId
  }, null, 'after').then(res => {
    if(res.code==='00000000'){
      state.confirmVisible = res.data;
      followInvoiceConfirmInfoRef.value && followInvoiceConfirmInfoRef.value.setSomeColumsVisiable();
    }
  })
}
const changeFollowType = (value, bizType)=>{
  if(value != null){
    state.showAcceptance=value.includes('Acceptance')
    state.showInvoice=value.includes('Invoice')
    state.showLicense=value.includes('License')
    state.showContract = value.includes('Acceptance') ||
        (value.includes('Invoice') && (bizType === 'DIRECT_LEASE_MOV_DOM' || bizType === 'DIRECT_LEASE_MOV_EXT' || bizType === 'DIRECT_LEASE_IMMOV' || bizType === 'FORMAL_BACK_LEASE_INVOICE'))
    state.showSelectInvoice=value.includes('Invoice') && props.param.workflowTask.taskDefKey === 'FollowMattersFlow_01'
    state.showZDAndHFReportList = value.includes('Acceptance') || value.includes('Invoice')
    state.showSupply = (bizType) && ['DIRECT_LEASE_MOV_DOM', 'DIRECT_LEASE_MOV_EXT', 'DIRECT_LEASE_IMMOV', 'FORMAL_BACK_LEASE_INVOICE', 'FORMAL_BACK_LEASE_NON_INVOICE'].includes(bizType)
    state.showSupplybizType = (bizType) && ['DIRECT_LEASE_MOV_DOM', 'DIRECT_LEASE_MOV_EXT', 'DIRECT_LEASE_IMMOV'].includes(bizType)
  }
}

const render = () => {
  return (
    <div>
      <Fieldset legend="基本信息"  showArrow={false}>
        <FollowMattersInfo followId={props.param.followId} contractId={props.param.contractId} ref={followMattersInfoRef}getSubRegionComponent={props.getSubRegionComponent} changeFollowType={changeFollowType} readOnly={props.readOnly || props.param.workflowTask.taskDefKey !== 'FollowMattersFlow_01'}/>
      </Fieldset>
      {state.showAcceptance&&
        <Fieldset legend="验收信息" showArrow={true}>
        <ContractAcceptanceInfo contractApplyId={props.param.contractApplyId} contractId={props.param.contractId} ref={contractAcceptanceInfoRef} readOnly={props.readOnly || props.param.workflowTask.taskDefKey !== 'FollowMattersFlow_01'}/>
        <ContractAcceptanceList contractApplyId={props.param.contractApplyId} contractId={props.param.contractId} objectId={props.param.followId} objectType={"FollowMattersDocList"} updateInfo={handleUpadate} fileRefresh={fileRefresh} readOnly={props.readOnly} taskDefKey={props.param.workflowTask.taskDefKey} taskName={props.param.workflowTask.taskName} showSupply={state.showSupply} showSupplybizType={state.showSupplybizType} />
      </Fieldset>
      }
      {state.showInvoice&&
        <div>
          {state.showSelectInvoice&&
            <Fieldset legend="发票清单(待选)" showArrow={true}>
              <FollowInvoiceList contractId={props.param.contractId} contractApplyId={props.param.contractApplyId} followId={props.param.followId} ref={followInvoiceListRef} refreshSelectedtInvoiceList={refreshSelectedtInvoiceList} readOnly={props.readOnly || props.param.workflowTask.taskDefKey !== 'FollowMattersFlow_01'} taskDefKey={props.param.workflowTask.taskDefKey} taskName={props.param.workflowTask.taskName} fileRefresh={fileRefresh}/>
            </Fieldset>
          }
          <Fieldset legend="发票清单(已选)" showArrow={true}>
            <FollowSelectedtInvoiceInfo contractId={props.param.contractId} contractApplyId={props.param.contractApplyId} followId={props.param.followId} ref={followSelectedtInvoiceInfoRef} readOnly={props.readOnly || props.param.workflowTask.taskDefKey !== 'FollowMattersFlow_01'}/>
            <FollowSelectedtInvoiceList contractId={props.param.contractId} contractApplyId={props.param.contractApplyId} followId={props.param.followId} ref={followSelectedtInvoiceListRef} refreshInvoiceList={refreshInvoiceList} readOnly={props.readOnly} taskDefKey={props.param.workflowTask.taskDefKey} objectId={props.param.followId} objectType={"FollowMattersDocList"} fileRefresh={fileRefresh} refreshSelectedtInvoiceList={refreshSelectedtInvoiceList}/>
            <FollowInvoiceConfirmInfo taskDefKey={props.param.workflowTask.taskDefKey} contractId={props.param.contractId} contractApplyId={props.param.contractApplyId} followId={props.param.followId} ref={followInvoiceConfirmInfoRef} getConfirmVisible={()=>state.confirmVisible} readOnly={props.readOnly || (props.param.workflowTask.taskDefKey !== 'FollowMattersFlow_01' && props.param.workflowTask.taskDefKey !== 'FollowMattersFlow_03' && props.param.workflowTask.taskDefKey !== 'FollowMattersFlow_03-1')}/>
          </Fieldset>
        </div>
      }
      {
        state.showLicense&&
        <Fieldset legend="许可证信息"  showArrow={false}>
          <FollowLicenseInfo followId={props.param.followId} contractId={props.param.contractId} contractApplyId={props.param.contractApplyId} ref={followLicenseInfoRef} followMattersInfoRef={followMattersInfoRef.value.getData} readOnly={props.readOnly}  objectId={props.param.followId} objectType={"FollowMattersDocList"} taskDefKey={props.param.workflowTask.taskDefKey} taskName={props.param.workflowTask.taskName} fileRefresh={fileRefresh}/>
      </Fieldset>
      }
      {state.showContract&&
          <FollowContractData followId={props.param.followId} contractId={props.param.contractId} flowType={'FollowMattersFlow'} getLesseeName={getLesseeName} readOnly={props.readOnly || props.param.workflowTask.taskDefKey !== 'FollowMattersFlow_01'}/>
      }
      {state.showZDAndHFReportList&&
      <Fieldset legend={"中登信息"} showArrow={true}>
        <ZDAndHFReportList
            procId={props.param?.procId}
            param={{...props.param,ObjectType:'FollowMattersFlow'}}
            readOnly={props.readOnly}
            showHF={false}
        />
      </Fieldset>
      }
    </div>
  );
}
defineExpose({
  saveData,
  saveWithoutValidate
})
</script>

<style lang="less">

</style>
