<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

const _this  = getCurrentInstance().proxy;

const props = defineProps({});

const formReady = async (voList) => {
  _this.voList = voList;
}

const render = () => {
  return (<DataTable
      dataFormId="major-AccidentSubsistProject"
      formReady={formReady}
      contextPath="after"
  />)
}
</script>
