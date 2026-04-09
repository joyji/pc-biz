<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { Modal, openModal } from '@amix/components/src/index';
import { openCustDetailPage } from '@/hooks/useAfterApiHook'

let _this = getCurrentInstance().proxy;
const props = defineProps({ param: Object });
const state = reactive({
});
console.log(props);


const formReady = (voList) => {
  _this.voList = voList;
  _this.voList.setColumnTemplate("custName", (text, record, i) => {
    // 客户名称
    return (
      <a
        onClick={() =>
          openEnterpriceReceiverModal(record)
        }
      >
        {text}
      </a>
    );
  });

  _this.voList.setColumnTemplate("contractNo", (text, record, i) => {
    // 合同编号
    return (
      <a
        onClick={() =>
          goToContract(record)
        }
      >
        {text}
      </a>
    );
  });
};


const dataReady = (voList) => {
  _this.voList = voList;
};

const openEnterpriceReceiverModal = (record) => {
  openCustDetailPage(_this, record.custId);
}

// 跳转合同详情
const goToContract = (record) => {
  _this.$flexTabs.open('合同详情', 'After/ContractLedger/ContractDetail', {
    contractApplyId: record.contractApplyId,
    contractStage: 1,
    contractId: record.contractNo,
    supplierId: '',
  });
}

const getData = () => {
  return _this.voList.getSelectedRow();
}
const render = () => {
  return (
    <DataTable
      dataFormId="filereview-SelectContractList"
      formReady={formReady}
      dataReady={dataReady}
      contextPath={'after'}
      autoScroll={true}
      pageSize={20}
    />
  )
}


defineExpose({
  getData
})
</script>