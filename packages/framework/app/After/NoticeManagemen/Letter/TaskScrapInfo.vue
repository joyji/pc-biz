<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>

const _this = getCurrentInstance().proxy;

const props = defineProps([""]);
const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
};

const dataReady = async (voInfo) => {
};

const getReason = (callback) => {
  _this.voInfo.validate((error) => {
    if (!error) {
      callback && callback(_this.voInfo.getValue('reason'));
    }
  });
}

const render = () => {
  return (
    <DetailInfo
      dataFormId="letters-TaskScrapInfo"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
    />
  );
};

defineExpose({ getReason });
</script>
