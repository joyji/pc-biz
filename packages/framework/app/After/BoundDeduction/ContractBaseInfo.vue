<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components";


const _this = getCurrentInstance().proxy;

const props = defineProps(['param']);

const state = reactive({ "boundDeuctionId": props.param.boundDeuctionId });

onMounted(() => {

});

const dataReady = (voInfo) => {
  _this.voInfo = voInfo;
  _this.voInfo.setItemTemplate('contractNo', (text, record, i) => {
    return <a onClick={() => openContractInfoDetail()}>{text}</a>;
  });
}

const openContractInfoDetail = (record, readOnly) => {
  _this.$flexTabs.open('合同详情', 'After/ContractLedger/ContractDetail', {
    contractApplyId: _this.voInfo.getData().contractApplyId,
    contractStage: 1,
    contractId: _this.voInfo.getData().contractId,
    supplierId: _this.voInfo.getData().supplierId,
    projNo: _this.voInfo.getData().projNo,
    custName: _this.voInfo.getData().custName,
    readOnly: true
  });
}

const save = (cb) => {
  _this.voInfo.saveData((err, values) => {
    cb(err, values)
  });
}

const _render = () => {
  return (
    <div>
      <DetailInfo
        dataFormId="bounddeduction-boundDeductionDetail"
        dataReady={dataReady}
        contextPath={"after"}
        params={{ boundDeuctionId: state.boundDeuctionId }}
      />
    </div>
  )
}
defineExpose({
  // 暴露方法供父组件调用
  save
})
</script>
