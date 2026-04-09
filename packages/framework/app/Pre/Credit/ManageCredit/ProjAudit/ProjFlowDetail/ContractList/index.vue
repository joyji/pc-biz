<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import {cache} from '@amix/tools';
import { onMounted } from 'vue';

const props = defineProps(['readOnly', 'param']);

let _this  = getCurrentInstance().proxy;
let insThis = {}
const state = reactive({
});

const formReady = (voList) => {
  insThis.voList = voList;
  insThis.voList.setColumnTemplate("contractNo", (text, record, index) => {
    return (
      <a onClick={() => {
        _this.$flexTabs.open('合同详情', 'After/ContractLedger/ContractDetail', {
          projManageId: record.projManageId,
          contractStage: record.contractStage,
          contractApplyId: record.contractApplyId,
          contractId: record.contractId,
          supplierId: record.supplierId,
          projNo: record.projNo,
          custName: record.lesseeName,
          readOnly: true
        });
      }}>{text}</a>
    )
  })
}

const dataReady = (voList) => {
  insThis.voList = voList;
};

const openContractInfoDetail = (record)=> {
  _this.$flexTabs.open('合同详情','After/ContractLedger/ContractDetail', {
    projManageId: record.projManageId,
    contractStage: record.contractStage,
    contractApplyId: record.contractApplyId,
    contractId: record.contractId,
    supplierId: record.supplierId,
    projNo: record.projNo,
    custName: record.lesseeName,
    readOnly: true
  });
}

const _render = () => {
  return (
    <DataTable
      dataFormId="credit-ProjLedgerContractList"
      formReady={formReady}
      dataReady={dataReady}
      simpleTable={true}
      params = {{
        projManageId : props.param.projManageId
      }}
      pageSize={20} 
      autoScroll={true}
      contextPath={"pre"}
    />
  )
}
</script>
