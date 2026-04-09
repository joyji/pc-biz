<template>
    <component :is='_renderProductSelectList'></component>
  </template>
  
  <script lang="jsx" setup>
  
  
  let _this  = getCurrentInstance().proxy
  const props = defineProps(['id'])
  const styleObj = {display:'block', maxWidth:'250px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'};

  const state = reactive({
  })
  
  const formReady = (voList) => {
    _this.voList = voList
    _this.voList.setColumnTemplate('bizType', (text, record, i) => {
    return (
        <AutoTooltip title={text} style={styleObj}>
          {text}
        </AutoTooltip>
    );
  });    

  }
  const dataReady = (voList) => {
    _this.voList = voList
  };

  const getSelectRows = () => {
    return _this.voList.getSelectedRows();
  }

  const tableRefresh = () => {
    _this.voList.refresh()
  }
  
  const _renderProductSelectList = () => {
    return (
        <DataTable
           dataFormId="product-productSelectList"
           formReady={formReady}
           dataReady={dataReady}
           selectionType="multiple"
           contextPath={'prod'}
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
  
  