<template>
  <component :is="render"></component>
</template>

<script lang="jsx" setup>
import { DataTable, DetailInfo } from "@amix/components";


const props = defineProps(['contractApplyId','originalContractApplyId','readOnly','dataReady','isChange','compareL','compareR','compareId','showDiff'])
let _this  = getCurrentInstance().proxy;

const dataReady = (voList) => {
  _this.voList = voList;

  if(props.showDiff) {
    _this.voList.getData().forEach(record => {
      if (record.operateType === 'add'){
        _this.voList.setRowClass(record.contractRelaId, 'ro-table-diff-add')
      }
      if (record.operateType === 'delete')
      _this.voList.setRowClass(record.contractRelaId, 'ro-table-diff-delete')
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
      dataFormId="contractissue-GuarenteeInformation"
      formReady={formReady}
      dataReady={dataReady}
      pageSize={0}
      contextPath="mid"
      compareL={props.compareL}
      compareR={props.compareR}
      compareId={props.compareId}
      showDiff={props.showDiff}
      majorKey="contractRelaId"
      reading={true}
      params={{
        contractApplyId: props.contractApplyId,
        originalContractApplyId: props.originalContractApplyId,
        isChange: props.isChange
      }}
      enableTotal
    />
  );
};
defineExpose({
  refresh
});
</script>
<style lang="less"></style>
