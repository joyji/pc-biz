<template>
  <component :is="_renderProfitInfo"></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components";

import {onUnmounted} from "vue";

const props = defineProps(["param", "reading",'compareL','compareR','compareId','showDiff','compare','originalContractApplyId','ready']);
let _this  = getCurrentInstance().proxy;
let insThis = {}
const state = reactive({
  readOnly: props.reading,
  isReady:false
});

onUnmounted(() =>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
  Object.keys(state).map(key => {
    state[key] = null
  })
})

const dataReady = (voInfo) => {
  insThis.voInfo = voInfo;
  state.isReady = true;
  props.ready&&props.ready()
};
const formReady = (voInfo) => {
  insThis.voInfo = voInfo;
};
const saveProfitInfo = (cb) => {
  insThis.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed);
    } else {
      _this.$refresh();
    }
    cb(err, values);
  });
};
const refresh = () => {
  insThis.voInfo.refresh();
};

const _renderProfitInfo = () => {
  return (
    <DetailInfo
      dataFormId="contractissue-ProfitInfo"
      dataReady={dataReady}
      formReady={formReady}
      contextPath="mid"
      params={{
        contractApplyId: props.originalContractApplyId? props.originalContractApplyId: props?.param?.contractApplyId,
        reading: state.readOnly,
      }}
      reading={state.readOnly}
      compareL={props.compareL}
      compareR={props.compareR}
      compareId={props.compareId}
      showDiff={props.showDiff}
      columnNumber={props.compareId?1:0}

    />
  );
};
defineExpose({
  // 暴露方法供父组件调用
  saveProfitInfo,
  refresh,
  isReady:()=>state.isReady
});
</script>
<style lang="less"></style>
