<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from '@amix/components';
import {onUnmounted} from "vue";

const props = defineProps({
  contractApplyId: String,
  setInvoiceList:Function,
  readOnly: Boolean,
  compareL: Object,
  compareR: Object,
  compareId: Object,
  showDiff: Object,
  ready:Function,
})
const _this = getCurrentInstance().proxy;
let insThis = {}

const state = reactive({
  originRentInvoiceType:[],
  originRentInvoiceCategory:[],
});

onUnmounted(()=> {
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
})

const formReady = (voinfo) => {
  insThis.voinfo = voinfo;
}

const dataReady = async (voinfo) => {
  insThis.voinfo = voinfo;
  props.ready&&props.ready();

  if (state.originRentInvoiceType.length === 0) {
    state.originRentInvoiceType.push(...insThis.voinfo.getDictItems('rentInvoiceType'));
  }

  if (state.originRentInvoiceCategory.length === 0) {
    state.originRentInvoiceCategory.push(...insThis.voinfo.getDictItems('rentInvoiceCategory'));
  }

  if(insThis.voinfo.getValue('taxQualification') === 'GeneralTaxpayer'){
    insThis.voinfo.setItemRequired('invoiceAddress', true);
    insThis.voinfo.setItemRequired('invoiceTelephone', true);
    insThis.voinfo.setItemRequired('invoiceAccount', true);
  }

  if (!props.readOnly) {

    try {
      const dictsData = await _this.$rest.post("/contractIssue/getInvoiceSettingDicts", {
        'bizForm': insThis.voinfo.getValue('bizForm'),
        'rentInvoiceCategory': insThis.voinfo.getValue('rentInvoiceCategory'),
        'rentInvoiceType': insThis.voinfo.getValue('rentInvoiceType'),
        'taxQualification': insThis.voinfo.getValue('taxQualification'),
        'contractApplyId': props.contractApplyId
      },null,'mid');

      if (dictsData.code === '00000000') {
        insThis.voinfo.setItemDict('rentInvoiceType', ()=>{
          console.log('state.originRentInvoiceType', state.originRentInvoiceType);
          return state.originRentInvoiceType.filter(item => dictsData.data.rentInvoiceTypes.includes(item.code));
        })
        insThis.voinfo.setItemDict('rentInvoiceCategory',()=>{
          return state.originRentInvoiceCategory.filter(item => dictsData.data.rentInvoiceSpecs.includes(item.code));;
        })
      }
    } catch (error) {
      _this.$Message.error(error.message);
    }
  }
  


}

const saveInvoiceInfo = (cb) => {
  return insThis.voinfo.saveData(cb);
}
const validateInvoiceInfo = (cb) => {
  return insThis.voinfo.validate(cb);
}
const changeInvoceInfo= async (properties, values, allValues)=>{
  //只有当 rentInvoiceCategory 或 rentInvoiceType 字段变更时才执行
  const changedKeys = Object.keys(values);
  const targetFields = ['rentInvoiceCategory', 'rentInvoiceType'];
  const isTargetFieldChanged = changedKeys.some(key => targetFields.includes(key));
  
  if (!isTargetFieldChanged) {
    return;
  }

  //方法开始执行时显示loading
  _this.$openLoading()
  
  try {
    const dictsData = await _this.$rest.post("/contractIssue/getInvoiceSettingDicts", {
      'bizForm': insThis.voinfo.getValue('bizForm'),
      'rentInvoiceCategory': insThis.voinfo.getValue('rentInvoiceCategory'),
      'rentInvoiceType': insThis.voinfo.getValue('rentInvoiceType'),
      'taxQualification': insThis.voinfo.getValue('taxQualification'),
      'contractApplyId': props.contractApplyId
    },null,'mid');

    if (dictsData.code === '00000000') {
      insThis.voinfo.setItemDict('rentInvoiceType', ()=>{
        return state.originRentInvoiceType.filter(item => dictsData.data.rentInvoiceTypes.includes(item.code));
      })
      insThis.voinfo.setItemDict('rentInvoiceCategory',()=>{
        return state.originRentInvoiceCategory.filter(item => dictsData.data.rentInvoiceSpecs.includes(item.code));
      })
    }
    
    let {rentInvoiceCategory,rentInvoiceType,taxQualification,invoiceCustId,invoiceCustName,taxNo,invoiceAddress,invoiceTelephone,invoiceAccount,invoiceBank} = allValues;
    //税务资质\租金发票类型\租金发票种类都有的时候
    if(rentInvoiceCategory&&rentInvoiceType&&taxQualification&&invoiceCustId&&invoiceCustName){
      const res = await _this.$rest.post('/contractIssue/queryContractBillingSettingDetail',{
        rentInvoiceCategory,rentInvoiceType,taxQualification,invoiceCustId,invoiceCustName,taxNo,invoiceAddress,invoiceTelephone,invoiceAccount,invoiceBank,contractApplyId:props.contractApplyId
      },undefined,"mid");
      
      if(res.code==='00000000'){
        props.setInvoiceList&&props.setInvoiceList(res.data)
      } else {
        _this.$Message.error(res.message);
      }
    }
  } catch (error) {
    _this.$Message.error(error.message);
  } finally {
    //无论成功还是异常都关闭loading
    _this.$closeLoading()
  }
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="contractissue-ContractBillingSettingInfo"
        dataReady={dataReady}
        formReady={formReady}
        contextPath="mid"
        onValuesChange={changeInvoceInfo}
        reading={props.readOnly}
        saveMessageEnable={false}
        params={{
          contractApplyId: props.contractApplyId
        }}
        compareL={props.compareL}
        compareR={props.compareR}
        compareId={props.compareId}
        showDiff={props.showDiff}
    />
  </div>;
}
defineExpose(({
  saveInvoiceInfo,
  validateInvoiceInfo
}))
</script>
<style lang='less'>

</style>
