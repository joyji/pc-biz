<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"

import numeral from "numeral";
import { nextTick } from "vue";

let _this  = getCurrentInstance().proxy
const props = defineProps(['contractApplyId','contractId','readOnly','compareL','compareR','compareId','showDiff'])

const formReady = (voInfo) => {
  _this.voInfo = voInfo
}

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
}

const refresh = () => {
  _this.voInfo.refresh();
}

const render = () => {
  return <div>
      <DetailInfo
          dataFormId={props.showDiff ? 'contractissue-CalculateInfo' : 'contractchange-CalculateInfo'}
          dataReady={dataReady}
          formReady={formReady}
          contextPath="mid"
          params={{
            contractApplyId: props.contractApplyId,
            contractId: props.contractId,
          }}
          reading={props.readOnly}
          compareL={props.compareL}
          compareR={props.compareR}
          compareId={props.compareId}
          showDiff={props.showDiff}
      />
  </div>;
}

defineExpose({
  refresh
})
</script>
<style lang='less'>

</style>
