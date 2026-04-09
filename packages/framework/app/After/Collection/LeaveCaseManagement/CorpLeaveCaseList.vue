<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps(["corpId"]);

const _this = getCurrentInstance().proxy;
const formReady = async (voinfo) => {
  _this.voinfo = voinfo;
};
const render = () => {
  return (
    <div>
      <DataTable dataFormId="collection-CorpLeaveCaseList"
        formReady={formReady}
        contextPath="after"
        params={{ corpId: props.corpId }} />
    </div>
  );
};
defineExpose({});
</script>
