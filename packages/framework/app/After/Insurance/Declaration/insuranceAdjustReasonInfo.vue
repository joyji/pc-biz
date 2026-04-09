<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { Upload } from '@amix/components';
import { reactive, useAttrs } from 'vue';

let _this  = getCurrentInstance().proxy;
const props = defineProps({
  insuranceDeclarationId: {
    type: String
  },
})
const attrs = useAttrs()

const formReady = (voInfo) => {
  _this.voInfo = voInfo
};

const dataReady = (voInfo) => {
};

const getAdjustReason = () => {
  return _this.voInfo.getData();
}
const validate = (cb) => {
  _this.voInfo.validate(cb)
}

const render = () => {
  return (
    <DetailInfo
      dataFormId="insurance-adjustReasonInfo"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      params={{
        insuranceDeclarationId: props.insuranceDeclarationId

      }}
    />
  )
}
defineExpose({
  getAdjustReason,
  validate
})
</script>
