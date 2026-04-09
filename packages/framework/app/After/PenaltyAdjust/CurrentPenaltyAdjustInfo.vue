<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { Message } from '@amix/components/src/index';

let _this  = getCurrentInstance().proxy;

const props = defineProps(['detailId']);

const state = reactive({});

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
}

const handleSave = (cb) => {
  // 校验本次数据的罚息金额是否大于应收罚息
  // 应收罚息
  const penaltyReceivable = _this.voInfo.getValue('penaltyReceivable');
  // 本次减免罚息
  const penaltyAdjust = _this.voInfo.getValue('penaltyAdjust');
  // 已收罚息
  const penaltyActual = _this.voInfo.getValue('penaltyActual');
  // 已减免罚息
  const penaltyReduced = _this.voInfo.getValue('penaltyReduced');
  const k = 10000000;
  if(penaltyAdjust >(penaltyReceivable * k - penaltyReduced * k - penaltyActual * k)/k){
    Message.error('减免罚息不能大于罚息余额');
    return;
  }
  _this.voInfo.saveData((err, value) => {
    if (!err) {
      // _this.voInfo.refresh();
    }
    cb && cb(err, value);
  });
}

const render = () => {
  return (<DetailInfo
    dataFormId="penaltyadjust-CurrentPenaltyAdjustInfo"
    formReady={formReady}
    contextPath="after"
    params={{ detailId: props.detailId }}
  />)
}

defineExpose({
  handleSave
})
</script>
