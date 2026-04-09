<template>
  <component :is="render"></component>
</template>

<script lang="jsx" setup>


const props = defineProps(['contractApplyId','contractId','readOnly','dataReady','isChange','compareL','compareR','compareId','showDiff'])
let _this  = getCurrentInstance().proxy;

const dataReady = (voList) => {
  _this.voList = voList;
  if(props.showDiff) {
    _this.voList.getData().forEach(record => {
      if (record.operateType === 'add'){
        _this.voList.setRowClass(record.times, 'ro-table-diff-add')
      }
      if (record.operateType === 'delete')
      _this.voList.setRowClass(record.times, 'ro-table-diff-delete')
    })
  }
};

const formReady = (voList) => {
  _this.voList = voList;
};

const refresh = () => {
  _this.voList.refresh();
};

const render = () => {
  return (
    <DataTable
      dataFormId={props.showDiff ? 'contractissue-FundRentPlan' : 'contractchange-FundRentPlanList'}
      dataReady={dataReady}
      formReady={formReady}
      pageSize={0}
      contextPath="mid"
      compareL={props.compareL}
      compareR={props.compareR}
      compareId={props.compareId}
      showDiff={props.showDiff}
      majorKey="times"
      reading={true}
      params={{
        contractApplyId: props.contractApplyId,
        contractId: props.contractId,
        isChange: props.isChange
      }}
    />
  );
};
defineExpose({
  // 暴露方法供父组件调用
  refresh,
});
</script>
<style lang="less"></style>
