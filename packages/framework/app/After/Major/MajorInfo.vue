<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>


const _this  = getCurrentInstance().proxy;

const props = defineProps(['data', 'param']);

const state = reactive({});

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
}

const render = () => {
  return (<DetailInfo dataFormId="major-MajorInfo" formReady={formReady} contextPath="after" />)
}
</script>
