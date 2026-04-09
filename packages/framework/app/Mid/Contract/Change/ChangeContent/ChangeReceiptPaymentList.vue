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
        _this.voList.setRowClass(record.capitalScheduleType, 'ro-table-diff-add')
      }
      if (record.operateType === 'delete')
      _this.voList.setRowClass(record.capitalScheduleType, 'ro-table-diff-delete')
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
      dataFormId={props.showDiff ? 'contractissue-ReceiptPaymentInfo' : 'contractchange-ReceiptPaymentList'}
      dataReady={dataReady}
      formReady={formReady}
      pageSize={0}
      compareL={props.compareL}
      compareR={props.compareR}
      compareId={props.compareId}
      contextPath="mid"
      showDiff={props.showDiff}
      majorKey="capitalScheduleType"
      reading={true}
      enableTotal
      params={{
        contractApplyId: props.contractApplyId,
        contractId: props.contractId,
        isChange: props.isChange
      }}
    />
  );
};
defineExpose({
  refresh
});
</script>
<style lang="less"></style>
