<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy;

const props = defineProps({});

const state = reactive({});

const formReady = async (voList) => {
  _this.voList = voList;
}

const render = () => {
  return (<DataTable
      dataFormId="major-PublicSentiment"
      formReady={formReady}
      contextPath="after"
  />)
}
</script>
