<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { Modal, rest, Message } from '@amix/components/src/index'

let _this  = getCurrentInstance().proxy
const props = defineProps(["contractDocumentId"])

const state = reactive({})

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
      dataFormId="esign-ESignRecordList"
      formReady={formReady}
      dataReady={dataReady}
      contextPath={'Mid'}
      showPagination = {false}
      params = {{contractDocumentId: props.contractDocumentId}}
  />)
}
</script>

<style lang="less">

</style>
