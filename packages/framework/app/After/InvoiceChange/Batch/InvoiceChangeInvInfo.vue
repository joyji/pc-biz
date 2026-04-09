<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import InvoiceChangeBatchAfterInvInfo from './InvoiceChangeBatchAfterInvInfo.vue';
import InvoiceChangeBatchBeforeInvInfo from './InvoiceChangeBatchBeforeInvInfo.vue';


const invoiceChangeBatchAfterInvInfo = ref({});

const invoiceChangeBatchBeforeInvInfo = ref({});

const props = defineProps(["params","readOnly"]);

onMounted(() => {
  console.log("info参数---:{}", props.params)
})
const formReady = async (voList) => {
  _this.voList = voList;

}
const item = () => {

}
const getData = (voList) => {
  const result = {};
  const afterData = invoiceChangeBatchAfterInvInfo.value.getData();



  result.afterData = afterData;
  // result.beforeData=beforeData;
  return result
}
const getBeforeData = () =>{
  return invoiceChangeBatchBeforeInvInfo.value.getInfoData();
}
const render = () => {
  console.log(props.params.recordId)
  return (
    <Fieldset legend={'开票信息'} showArrow={true}>
           <Row class="ro-diff-container">
          <Col span={12} class={'colLeft'}>
            <div className="ro-diff-title">变更前</div>
          <InvoiceChangeBatchBeforeInvInfo
            params={{ recordId: props.params.recordId}}
            ref={invoiceChangeBatchBeforeInvInfo}
          />
        </Col>
        <Col span={12} class={'colRight'}>
            <div className="ro-diff-title">变更后</div>
          <InvoiceChangeBatchAfterInvInfo
              getBeforeData = {getBeforeData}
            params={{ recordId: props.params.recordId,readOnly:props.params.readOnly}}
            ref={invoiceChangeBatchAfterInvInfo}
            // getInfoData={getData()}
          />
        </Col>
      </Row>
    </Fieldset>
  )
}


defineExpose({
  getData,
  validate:(cb)=>invoiceChangeBatchAfterInvInfo.value.validate(cb)
})
</script>

<style lang='less'>
.contractAssetChangeConInfo {
  .colLeft {
    border-width: 1px;
    border-color: #F2F3F5;
    border-style: solid;
    margin-top: 10px;
  }

  .colRight {
    border-width: 1px;
    border-color: #F2F3F5;
    border-style: solid;
    border-left-color: transparent;
    margin-top: 10px;
  }
}
</style>
