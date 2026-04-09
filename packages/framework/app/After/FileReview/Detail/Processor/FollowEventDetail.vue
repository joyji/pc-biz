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
  _this.voInfo = voInfo;
  voInfo.setValue("followId", props.followId);
};
const dataReady = (voInfo) => {
  _this.voInfo = voInfo;
  voInfo.setValue("followId", props.followId);
};
const saveData = (cb) => {
  _this.voInfo.saveData((err, values) => {
    cb(err, values);
  });
};

const render = () => {
  return (
    <DetailInfo
      dataFormId="major-FollowEventDetail"
      formReady={formReady}
      dataReady={dataReady}
      params={{ followId: props.followId }}
      context={env.context}
    />
  );
};
defineExpose({ saveData });
</script>
