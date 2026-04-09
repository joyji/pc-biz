<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { openCustDetailPage, openContractDetailPage } from'@/hooks/useAfterApiHook'


let _this  = getCurrentInstance().proxy;
let insThis = {}
const props = defineProps(['data', 'param']);

const state = reactive({});

const formReady = async (voInfo) => {
  insThis.voInfo = voInfo;

  insThis.voInfo.setItemTemplate('repaymentCustName',(text, record, i) => {
    return <a onClick={() => handleCustDetail()}>{text}</a>;
  });

  insThis.voInfo.setItemTemplate('contractNumber', (text, record, i) => {
    return <a onClick={() => handleContractDetail()}>{text}</a>;
  });
}

const checkCapitalScheduleVerificationed = (callback) => {
  const contractId = insThis.voInfo.getValue('contractId');
  _this.$rest.get('/penaltyAdjust/checkCapitalScheduleVerificationed/' + contractId, {}, null, 'after').then(res => {
    if (res) {
      if (callback) {
        callback(res.data)
      }
    }
  })
    .catch(error => {
      _this.$Message.error(error.message)
      // 处理异常
      console.log('getDiySignOrder error:', error);
    })

}

const handleCustDetail = () => {
  const custId = insThis.voInfo.getValue('repaymentCustId');
  openCustDetailPage(_this, custId);
}

const handleContractDetail = () => {
  const contractId = insThis.voInfo.getValue('contractId');
  openContractDetailPage(_this, contractId, '1');
}

const render = () => {
  return (
    <DetailInfo
      dataFormId="penaltyadjust-ContractBaseInfo"
      formReady={formReady}
      contextPath="after"
      params={{ applyId: props.param.applyId }}
    />)
}


defineExpose({
  checkCapitalScheduleVerificationed
})
</script>
