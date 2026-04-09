<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from '@amix/components';
import {onUnmounted} from "vue";

const props = defineProps({
  contractApplyId: String,
  readOnly: Boolean
})
const _this = getCurrentInstance().proxy;
let insThis = {}

onUnmounted(()=> {
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
})

const formReady = (voinfo) => {
  insThis.voinfo = voinfo;
}

const dataReady = (voinfo) => {
  insThis.voinfo = voinfo;
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="contractissue-ContractOtherInfo"
        dataReady={dataReady}
        formReady={formReady}
        contextPath="mid"
        reading={props.readOnly}
        saveMessageEnable={false}
        params={{
          contractApplyId: props.contractApplyId
        }}
    />
  </div>;
}
</script>
<style lang='less'>

</style>
