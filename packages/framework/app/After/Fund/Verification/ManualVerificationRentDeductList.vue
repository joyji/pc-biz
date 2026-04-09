<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps(["contractIds"]);

const _this = getCurrentInstance().proxy;

const state = reactive({});

const formReady = (voList) => {
  _this.voList = voList;
};

const dataReady = (voList) => {
  _this.voList = voList;
};

const manualDeduction = () => {
  const dataList = _this.voList.getData();
  if(!dataList || dataList.length === 0){
    return new Promise((resolve) => {
      resolve({message: '合同无可用保证金抵扣计划，未抵扣！'});
    });
  }

  return _this.$rest.post(`/fund/verification/manualDeduction`, props.contractIds, null, 'after');
}


const render = () => {
  return (
    <div>
      <DataTable
        dataFormId="fund-ManualVerificationRentDeductList"
        params={{
          contractIds: props.contractIds,
        }}
        formReady={formReady}
        dataReady={dataReady}
        contextPath="after"
      />
    </div>
  );
};

defineExpose({
  manualDeduction,
});
</script>
