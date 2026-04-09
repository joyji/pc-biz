<template>
    <component :is='render'></component>
  </template>
  <script lang="jsx" setup>
  
  import { Modal, rest, Message } from '@amix/components/src/index'
  
  let _this  = getCurrentInstance().proxy
  const props = defineProps(['diyCancelApplyId', 'objectType'])
  
  const state = reactive({})
  
  onMounted(() => {
  })
  
  const formReady = async (voList) => {
    _this.voList = voList;
  };
  const dataReady = (voList) => {
    _this.voList = voList;
  };
  
  const tableRefresh = () => {
    _this.voList.refresh();
  };
  
  const render = () => {
    return (<DataTable
        dataFormId="esign-ESignDiyCancelSignerList"
        formReady={formReady}
        dataReady={dataReady}
        contextPath="mid"
        params = {{diyCancelApplyId: props.diyCancelApplyId, objectType: props.objectType}}
    />)
  }
  </script>
  
  <style lang="less">
  
  </style>
  