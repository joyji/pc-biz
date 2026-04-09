<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>

import { DetailInfo } from "@amix/components";
import env from "@/../app/Prod/env";

let _this  = getCurrentInstance().proxy;
const props = defineProps(["followId"]);
const state = reactive({});

onMounted(() => { });
const formReady = (voInfo) => {

};
const dataReady = (voInfo) => {

};
const saveData = (cb) => {
  _this.voInfo.saveData((err, values) => {
    cb(err, values);
  });
};

const render = () => {
  return (
    <DetailInfo
      dataFormId="filereview-GenerateContract"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
    />
  );
};
defineExpose({ saveData });
</script>