<script lang="jsx" setup>

import {DataTable} from "@amix/components";

import ContractDetail from '../../../After/ContractLedger/ContractDetail';
let _this  = getCurrentInstance().proxy

const props = defineProps({
    projNo: String,
    close: Function,
})

const formReady = (table) => {
  _this.table = table;
  _this.table.setColumnTemplate('contractNo', (text, record, index) => {
    return (
        <A onClick={() => {
          _this.$rest.post(`/contractLedger/checkContractAuth/${record.contractNo}`, {}, undefined, 'after').then(res => {
            if (res && res.data) {
              _this.$flexTabs.open('合同详情', 'After/ContractLedger/ContractDetail', {
                contractApplyId: record.contractApplyId,
                contractStage: record?.contractStage,
                contractId: record.contractId,
                supplierId: record.supplierId,
              });
              props.close && props.close()
            } else {
              _this.$Message.error('未拥有权限！')
            }
          })
        }}>{text}</A>
    )
  })
}

const _render = () => {
    return (
        <DataTable
            dataFormId="contractledger-ContractInProjList"
            formReady= {formReady}
            params={{projNo:props.projNo}}
            // hideAdBtn = {true}
            contextPath="after"
        />
    )
}

</script>

<template>
    <component :is = "_render" />
</template>

<style scoped lang="less">

</style>