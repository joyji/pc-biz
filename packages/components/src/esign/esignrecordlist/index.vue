<template>
    <component :is='render'></component>
</template>

<script lang="jsx" setup>
 

const COMPONENT_NAME = 'RoEsignRecordList'

defineOptions({
    name: COMPONENT_NAME
})
    
const  _this  = getCurrentInstance().proxy;
 const attrs = useAttrs()

const props = defineProps({
    dataFormId:{
      type:String,
      require:true
    },
    contractDocumentId:{
        type:String,
        require:true
    }
})
  const state = reactive({...props})
  
  onMounted(() => {
  })
  
  const formReady = async (voList) => {
    _this.voList = voList;
  };
  
  const dataReady = (voList) => {
    // 操作类型
    _this.voList.setColumnTemplate('operateType', (text, record, i) => {
        switch (text) {
          case 0:
              return "发起签署";
          case 1:
              return "查看";
          case 2:
              return "签署";
          case 3:
              return "下载";
          case 4:
              return "已仔细阅读文件";
          default:
              return "未知";
        }
      });
    
    _this.voList = voList;
  };
  
  const tableRefresh = () => {
    _this.voList.refresh();
  };
  
  const render = () => {
    return (<DataTable
        dataFormId={state.dataFormId}
        formReady={formReady}
        dataReady={dataReady}
        showPagination = {false}
        contextPath={'mid'}
        params = {{contractDocumentId: state.contractDocumentId}}
    />)
  }

  </script>
  
  <style lang="less">
  
  </style>
  