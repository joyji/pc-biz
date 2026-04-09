<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import ContractChangeApplyInfo from "./ContractChangeApplyInfo.vue";
import ContractBaseInfo from "../Issue/Business/ContractBaseInfo.vue";
import OriginalSalesContractInfo from "../Issue/Business/OriginalSalesContractInfo.vue";
import LessorBaseInfo from "../Issue/Business/LessorBaseInfo.vue";
import LeaseeBaseInfo from "../Issue/Business/LeaseeBaseInfo.vue";
import SupplierBaseInfo from "../Issue/Business/SupplierBaseInfo.vue";
import ContractBillingSettingInfo from "../Issue/Business/ContractBillingSettingInfo.vue";
import ContractBillingSettingList from "../Issue/Business/ContractBillingSettingList.vue";
import ContractFollowInfo from '../Issue/Business/ContractFollowInfo.vue'
import ContractOtherInfo from "../Issue/Business/ContractOtherInfo.vue";
import {reactive} from "vue";

let _this  = getCurrentInstance().proxy

const props = defineProps({
  param: Object,
  readOnly: Boolean,
  getSubRegionComponent:Function
})
const state = reactive({
  show:false,
  showAcceptance:false,
  loading:true,
  resreshSignatoryTaskDefKeyList :['ContractIssueFlow_01', 'ContractIssueFlow_05', 'ContractChangeFlow_01', 'ContractChangeFlow_05']
})
let contractChangeApplyInfoRef = ref('')
let contractBaseInfoRef = ref('')
let originalSalesContractInfoRef = ref('')
let lessorBaseInfoRef = ref('')
let leaseeBaseInfoRef = ref('')
let invoiceInfoRef = ref('')
let invoiceListRef = ref('')
let contractFollowInfoRef = ref('')

onMounted(()=>{
  _this.$rest.get('/contractIssue/showSupplierBaseInfo', {contractApplyId:props.param.contractApplyId},undefined,"mid").then(result => {
    state.loading = false;
    state.show = result.data;
  })
})

onUnmounted(() => {
  contractChangeApplyInfoRef = null
  contractBaseInfoRef = null
  originalSalesContractInfoRef = null
  lessorBaseInfoRef = null
  leaseeBaseInfoRef = null
  invoiceInfoRef = null
  invoiceListRef = null
  contractFollowInfoRef = null
})

const saveAll = ()=>{
  return new Promise((resolve,reject)=>{
    Promise.all([
      contractChangeApplyInfoRef.value.saveContractChangeApplyInfo(),
      contractBaseInfoRef.value.saveContractBaseInfo(),
      originalSalesContractInfoRef.value.saveOriginalSalesContractInfo(),
      lessorBaseInfoRef.value.saveLessorBaseInfo(),
      leaseeBaseInfoRef.value.saveLeaseeBaseInfo(),
      invoiceInfoRef.value.saveInvoiceInfo(),
      invoiceListRef.value.saveInvoiceList(),
      contractFollowInfoRef.value.saveContractFollowInfo()
    ]).then(res=>{
      resolve()
    }).catch(e=>{
      reject(e)
    })
  })
}
const setInvoiceList = (invoiceList)=>{
  invoiceListRef.value.setInvoiceList(invoiceList)
}
const fileRefresh = () =>{
  props.getSubRegionComponent&&props.getSubRegionComponent('contractChangeDocList')&&props.getSubRegionComponent('contractChangeDocList').refresh&&props.getSubRegionComponent('contractChangeDocList').refresh()
}
//验收详情组件引用
const handleUpadate = () => {
  contractAcceptanceInfoRef.value && contractAcceptanceInfoRef.value.refreshDetailInfo();
}
const showContractAcceptanceInfo = () => {
  state.showAcceptance = true;
}
const refreshOriginalSalesContractInfo = () =>{
  originalSalesContractInfoRef.value.refreshOriginalSalesContractInfo && originalSalesContractInfoRef.value.refreshOriginalSalesContractInfo()
  invoiceListRef.value.refresh&&invoiceListRef.value.refresh()
}
const refreshCancelDocument = (value) => {
  let contractDocument = props.getSubRegionComponent("contractDocument")
  contractDocument&&contractDocument.refreshCancelDocument(value)
}
const wrapPromise = (cb, sourceName) => {
  return new Promise((resolve, reject) => {
    try {
      cb().then(res => resolve(res)).catch(e => {
        if (typeof e === 'object') {
          e.sourceName = sourceName
        }
        reject(e)
      })
    } catch (e) {
      if (typeof e === 'object') {
        e.sourceName = sourceName
      }
      reject(e)
    }
  })
}
const validateAll = ()=>{
  return new Promise((resolve,reject)=>{
    if(props.readOnly){
      resolve()
      return
    }
    Promise.all([
      wrapPromise(contractBaseInfoRef.value.validateContractBaseInfo, '基本信息'),
      wrapPromise(originalSalesContractInfoRef.value.validateOriginalSalesContractInfo, '原始购销合同信息'),
      wrapPromise(lessorBaseInfoRef.value.validateLessorBaseInfo, '出租人基本信息'),
      wrapPromise(leaseeBaseInfoRef.value.validateLeaseeBaseInfo, '承租人基本信息'),
      wrapPromise(invoiceInfoRef.value.validateInvoiceInfo, '开票信息'),
      wrapPromise(invoiceListRef.value.validateInvoiceList, '开票信息'),
      wrapPromise(contractFollowInfoRef.value.validateContractFollowInfo, '跟踪信息')
    ]).then(res => {
      resolve(res)
    }).catch(e=>{
      reject(e)
    })
  })
}

const resreshSignatory = async () => {
  state.loading = true;
  try {
    const res = await _this.$rest.post('/contractIssue/resreshSignatory', {contractApplyId:props.param.contractApplyId},undefined,"mid");
    if (res && res.code === '00000000') {
      if (res.data && res.data === "切换出租人操作告知（请注意，切换出租人并保存后、需要重新生成合同文本）"){
        _this.$Modal.confirm({
          title: "切换出租人操作告知",
          content: "请注意，切换出租人并保存后、需要重新生成合同文本",
          onOk: () => {
          }
        });
      } else {
        _this.$Message.success('刷新合同各方信息成功。');
      }
    } else {
      _this.$Message.error('刷新合同各方信息失败。');
    }
    // if (result) {
    //   _this.$Message.success('刷新合同各方信息成功。');
    // } else {
    //   _this.$Message.error('刷新合同各方信息失败。');
    // }
    state.loading = false;
    _this.$flexTabs.refresh();
  } catch (e) {
    state.loading = false;
    _this.$Message.error('刷新合同各方信息失败。');
  }

}

const changeHasSpecialCreditIssuePremise = (value) =>{
  contractBaseInfoRef?.value?.setValue('hasSpecialCreditIssuePremise',value)
  contractBaseInfoRef.value.saveContractBaseInfo()
}

const render = () => {
  if(state.loading){
    return null;
  }
  return (<div>
        <Fieldset legend="变更信息"  showArrow={false}>
          <ContractChangeApplyInfo contractApplyId={props.param.contractApplyId} ref={contractChangeApplyInfoRef} refreshCancelDocument={refreshCancelDocument} readOnly={props.readOnly}/>
        </Fieldset>
        <Fieldset legend="基本信息"  showArrow={false}>
          <ContractBaseInfo contractApplyId={props.param.contractApplyId} ref={contractBaseInfoRef} readOnly={props.readOnly}/>
        </Fieldset>
        <Fieldset legend="原始购销合同信息"  showArrow={false}>
          <OriginalSalesContractInfo contractApplyId={props.param.contractApplyId} ref={originalSalesContractInfoRef} readOnly={props.readOnly}/>
        </Fieldset>
        <Fieldset legend="合同各方"  showArrow={false}>
          <Button onClick={() => resreshSignatory()} type='primary' disabled={props.readOnly|| !state.resreshSignatoryTaskDefKeyList.includes(props.param.record.taskDefKey)}>刷新</Button>
          <Fieldset legend="出租方基本信息(甲方)"  showArrow={false} >
            <LessorBaseInfo contractApplyId={props.param.contractApplyId} taskDefKey={props.param.workflowTask.taskDefKey} readOnly={props.readOnly} ref={lessorBaseInfoRef}/>
          </Fieldset>
          <Fieldset legend="承租方基本信息(乙方)"  showArrow={false}>
            <LeaseeBaseInfo contractApplyId={props.param.contractApplyId} ref={leaseeBaseInfoRef} readOnly={props.readOnly}/>
          </Fieldset>
          {state.show? <Fieldset legend="供应商信息"  showArrow={false}>
            <SupplierBaseInfo contractApplyId={props.param.contractApplyId} readOnly={props.readOnly}/>
          </Fieldset>:''}
        </Fieldset>
        <Fieldset legend="开票信息" showArrow={true}>
          <ContractBillingSettingInfo contractApplyId={props.param.contractApplyId} ref={invoiceInfoRef} setInvoiceList={setInvoiceList} readOnly={props.readOnly}/>
          <ContractBillingSettingList contractApplyId={props.param.contractApplyId} ref={invoiceListRef} readOnly={props.readOnly}/>
        </Fieldset>
        <Fieldset legend="跟踪信息" showArrow={true}>
          <ContractFollowInfo contractApplyId={props.param.contractApplyId} showContractAcceptanceInfo={showContractAcceptanceInfo} ref={contractFollowInfoRef} readOnly={props.readOnly}/>
        </Fieldset>
        <Fieldset legend="其他信息" showArrow={true}>
          <ContractOtherInfo contractApplyId={props.param.contractApplyId} readOnly={props.readOnly}/>
        </Fieldset>
    </div>
      );
}
defineExpose({
  saveAll,
  handleUpadate,
  refreshOriginalSalesContractInfo,
  changeHasSpecialCreditIssuePremise,
  validateAll
})
</script>

<style lang="less"> 

</style>
