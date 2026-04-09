<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>


import { DetailInfo } from "@amix/components";
import InvoiceChangeInvInfo from "./InvoiceChangeInvInfo.vue";
import InvoiceChangeBatchConChoose from "./InvoiceChangeBatchConChoose.vue";
import InvoiceChangeBatchAfterInvInfo from "./InvoiceChangeBatchAfterInvInfo.vue";

let _this  = getCurrentInstance().proxy;

const props = defineProps(["param","readOnly"]);

const invoiceChangeInvInfo = ref({});

const invoiceChangeBatchConChoose = ref({});

onMounted(()=>{
  console.log(props)
})
const dataReady = async (voInfo) => {
  _this.voInfo = voInfo;
}
const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
}

const getBatchData = () => {
  const result = {};
  const dataInfo = _this.baseInfo.getData();
  const invoiceData = invoiceChangeInvInfo.value.getData();
  const contractData = invoiceChangeBatchConChoose.value.getData();
  result.dataInfo = dataInfo;
  result.invoiceData = invoiceData;
  result.contractData = contractData;
  result.recordId = props.param.recordId;
  result.contractNo = props.param.contractNo
  return result;
}
const baseFormReady=(voInfo)=> {
  _this.baseInfo = voInfo;
  _this.baseInfo.setItemTemplate('repaymentCustName', (text, record, i) => {
    return <a onClick={() => toDetail(text,false)}>{text}</a>;
  })
}
const baseDataReady=()=>{

}

const toDetail = (text, readOnly) => {
  _this.$rest.post('/InvoiceChange/getCustByCustName',{
    custName:text
  },undefined,'after').then((res)=>{
    _this.$flexTabs.open('客户详情', 'Cust/CustomerMana/EnterpriseList/EnterpriseInfo', {
      id: res.data,
      readOnly:true
    })
  })
}
const render = () => {
  console.log(props)
  return (
    <div>
      <DetailInfo
        dataFormId="invoicechange-InvoiceChangeBatchBaseInfo"
        formReady={baseFormReady}
        dataReady={baseDataReady}
        contextPath="after"
        params={{ contractNo: props.param.contractNo}}
      />
      <InvoiceChangeInvInfo
        params={{
          contractNo: props.param.contractNo,
          recordId: props.param.recordId,
          readOnly:props.readOnly
        }}
        formReady={formReady}
        dataReady={dataReady}
        ref={invoiceChangeInvInfo}
      />
      <InvoiceChangeBatchConChoose
        params={{
          recordId: props.param.record.recordId || props.param.recordId,
          readOnly:props.readOnly
        }}
        ref={invoiceChangeBatchConChoose}
      />
    </div>
  )
}
defineExpose({
  // 暴露方法供父组件调用
  getBatchData,
  validate:(cb)=>invoiceChangeInvInfo.value.validate(cb)
})
</script>
