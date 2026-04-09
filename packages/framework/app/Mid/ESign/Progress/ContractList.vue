<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { Modal, rest, Message } from '@amix/components/src/index'
import dayjs from "dayjs"; 
const _this = getCurrentInstance().proxy;
const props = defineProps({})

const state = reactive({})

onMounted(() => {
})

const fmtDateTime = () => {
  _this.voList.setColumnTemplate("createdTime", (text, record, i) =>
    dayjs(record.createdTime).format("YYYY-MM-DD HH:mm:ss")
  );
};
const formReady = async (voList) => {
  _this.voList = voList;
    voList.addButton([{
      name: '查看签约详情',
      selectBind: true,
      onClick: handleViewDetail
    }]
  )

  //格式化创建时间
  fmtDateTime ();
};

const handleViewDetail = () => {
  const row = _this.voList.getSelectedRow();
   _this.$flexTabs.open(`签约详情`, 'Mid/ESign/Progress/ContractDetail', {
      contractId: row.contractId,
      contractApplyId: row.contractApplyId,
      isTabPage: 'true'
  });
}

const handleContractDetail = (record) => {
  _this.$rest.get("/contract/verifyContractStage", {
    contractId: record.contractId
  },undefined,"after").then((res) => {
    const data = res.data;
    _this.$flexTabs.open('合同详情-' + record.contractNo, 'After/ContractLedger/ContractDetail', {
      contractApplyId: record.contractApplyId,
      contractStage: data.contractStage,
      contractId: record.contractId,
      supplierId: record.supplierId,
    });
  }).catch((error) => {
    // 处理异常
    console.error(error)
    _this.$Message.error(error.message)
  })
}



const dataReady = (voList) => {
  _this.voList = voList;
  _this.voList.setColumnTemplate('contractNo', (text, record, i) => {
    return <a onClick={() => handleContractDetail(record)}>{text}</a>;
  });
};

const tableRefresh = () => {
  _this.voList.refresh();
};

const render = () => {
  return (<DataTable
      dataFormId="esign-ESignProgressContractList"
      formReady={formReady}
      contextPath="mid"
      pageSize={20}
      autoScroll={true}
      enableTotal
      dataReady={dataReady}
  />)
}
</script>

<style lang="less">

</style>
