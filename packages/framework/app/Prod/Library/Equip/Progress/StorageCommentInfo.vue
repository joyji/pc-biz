<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>

import { DetailInfo } from "@amix/components";

let _this  = getCurrentInstance().proxy;
const props = defineProps(["relationRecordIds"]);

const formReady = (voInfo) => {
  _this.voInfo = voInfo;
};


const saveData = (cb) => {
  _this.voInfo.saveData((err, values) => {
    cb(err, values);
  },{"relationRecordIds":props.relationRecordIds});
};
const render = () => {
  return (
    <DetailInfo
      dataFormId="equip-StorageCommentInfo"
      formReady={formReady}
      // params={{ relationRecordId: props.relationRecordIds }}
      contextPath={'Prod'}
    />
  );
};
defineExpose({ saveData });
</script>

<style lang="less"></style>
