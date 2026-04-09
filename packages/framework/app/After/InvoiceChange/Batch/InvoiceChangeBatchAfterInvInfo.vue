<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { DetailInfo } from "@amix/components";
import InvoiceChangeBatchBeforeInvInfo from "./InvoiceChangeBatchBeforeInvInfo.vue";

let _this  = getCurrentInstance().proxy;

const props = defineProps(["params","getBeforeData"]);
// const props = defineProps({
//   contractNo: String,
//   getInfoData:Function
// });
onMounted(() => {
  console.log("info3参数---:{}", props.params.status)
})

const dataReady =  (voInfo) => {
  _this.voInfo = voInfo;
}

const validate = (cb)=>{
  _this.voInfo.validate(err=>{
    if(!err){
          cb&&cb()
    }else{
      _this.$Message.warn('必输项未填写，请检查！')
    }
  })
}


const getData = (voInfo) => {
  return _this.voInfo.getData()
}
const formReady = (voInfo) => {
  _this.voInfo = voInfo;
  const beforeData = props.getBeforeData && props.getBeforeData()
  _this.invoiceCategoryDictItems = JSON.parse(
      JSON.stringify(_this.voInfo.getDictItems('rentInvoiceCategory'))
  );
  // if (beforeData.taxQualification==='GeneralTaxpayer'&&beforeData.bizForm==='DirectLease'){
  //   _this.voInfo.setItemDict('rentInvoiceCategory', () => {
  //     return _this.invoiceCategoryDictItems.filter((item) =>
  //         ['invoicetype1', 'invoicetype2', 'invoicetype7','invoicetype9','invoicetype10'].contains(item.code)
  //     );
  //   })
  // }else {
  //   _this.voInfo.setItemDict('rentInvoiceCategory', () => {
  //     return _this.invoiceCategoryDictItems.filter((item) =>
  //         ['invoicetype2', 'invoicetype7','invoicetype9'].contains(item.code)
  //     );
  //   })
  // }




  _this.voInfo.setItemOnChange('rentInvoiceCategory', value => selectRentInvoiceType(value));
}

const selectRentInvoiceType=(value)=>{
  const beforeData=props.getBeforeData&&props.getBeforeData()
  if (beforeData.rentInvoiceCategory==='invoicetype9') {
     if (value==='invoicetype2'||value==='invoicetype7'){
       _this.$Message.warn("变更前开票种类为'数电票普通发票'，不能变更为'增值税普通发票'或'增值税电子发票'");
     }
  }
}

const toDetail = (text, readOnly) => {
  _this.$rest.post('/InvoiceChange/getCustByCustName',{
    custName:text
  }, null, 'after').then((res)=>{
    _this.$flexTabs.open('客户详情', 'Cust/CustomerMana/EnterpriseList/EnterpriseInfo', {
      id: res.data,
      readOnly:true
    })
  })
}


const render = () => {
  return (
    <DetailInfo
      dataFormId="invoicechange-InvoiceChangeBatch_InvoiceInfo_after"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      params={{ recordId: props.params.recordId }}
      reading={props.params.readOnly}
    />
  )
}
defineExpose({
  getData,
  validate:validate
})
</script>