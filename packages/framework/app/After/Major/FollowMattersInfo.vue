<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

const _this = getCurrentInstance().proxy;

const props = defineProps({});

const formReady = async (voList) => {
  _this.voList = voList;
  voList.addButton([{
    name: '导出',
    onClick: handlerExport
  }]);
}

const handlerExport = () => {
}

const render = () => {
  return (<DataTable
    dataFormId="major-FollowMattersInfo"
    formReady={formReady}
    contextPath="after"
  />)
}
</script>
