<template>
    <component :is='render'></component>
  </template>
  <script lang="jsx" setup>
  
  import { Modal, rest, Message } from '@amix/components/src/index'
  
  let _this  = getCurrentInstance().proxy
  const props = defineProps(['objectId', 'objectType'])
  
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
        dataFormId="supplier-ESignSignerList"
        formReady={formReady}
        contextPath={'cust'}
        dataReady={dataReady}
        params = {{objectId: props.objectId, objectType: props.objectType}}
    />)
  }
  </script>
  
  <style lang="less">
  
  </style>
  