<template>
    <component :is='_renderSupplierSelectList'></component>
  </template>
  <script lang="jsx" setup>
  
  import { cache } from '@amix/tools';
  let _this  = getCurrentInstance().proxy
  const props = defineProps(['id'])
  
  const state = reactive({
  })
  
  const formReady = (voList) => {
    _this.voList = voList

  }
  const dataReady = (voList) => {
    _this.voList = voList
    _this.voList.getData().forEach((item)=>{
      item.provineCity = (item.regAddressProvince?_this.voList.getDictItem('provineCity',item.regAddressProvince)?.['name']:'')+(item.regAddressCity?_this.voList.getDictItem('provineCity',item.regAddressCity)?.['name']:'');
    })
  };

  const getSelectRows = () => {
    return _this.voList.getSelectedRows();
  }

  const tableRefresh = () => {
    _this.voList.refresh()
  }
  
  const _renderSupplierSelectList = () => {
    return (
        <DataTable
           dataFormId="supplier-diffPricingSupplierList"
           formReady={formReady}
           dataReady={dataReady}
           params={{
            userId:cache.getUser().id
           }}
           selectionType="multiple"
           contextPath={'cust'}
        />
    )
  }
  defineExpose({
    // 暴露方法供父组件调用
    getSelectRows
  })
  </script>
  <style lang='less'>
  </style>
  
  