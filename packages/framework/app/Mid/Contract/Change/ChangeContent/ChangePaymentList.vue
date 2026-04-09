<template>
  <component :is="render"></component>
</template>

<script lang="jsx" setup>
import { DataTable } from "@amix/components";


const props = defineProps(['contractApplyId','contractId','readOnly','dataReady','isChange','compareL','compareR','compareId','showDiff'])
let _this  = getCurrentInstance().proxy;

const state = reactive({
  readOnly:props.reading,
  curTaskDefKey: props.param?.workflowTask?.taskDefKey
})

const dataReady = (voList) => {
  _this.voList = voList;
  if(props.showDiff) {
    _this.voList.getData().forEach(record => {
      if (record.operateType === 'add'){
        _this.voList.setRowClass(record.dropsSequence, 'ro-table-diff-add')
      }
      if (record.operateType === 'delete')
      _this.voList.setRowClass(record.dropsSequence, 'ro-table-diff-delete')

    })
  }
};

const formReady = (voList) => {
  _this.voList = voList;
  if(state.readOnly || (state.curTaskDefKey !== 'ContractIssueFlow_05' && state.curTaskDefKey !== 'ContractChangeFlow_05')){
    insThis.voList.setColumnsReadOnly('dropsNumber');
  }
}

const refresh = () =>{
  return _this.voList.refresh()
}


const render = () => {
  return (
    <DataTable
      dataFormId={props.showDiff ? 'contractissue-PaymentInfo' : 'contractchange-PaymentInfo'}
      dataReady={dataReady}
      formReady={formReady}
      pageSize={0}
      compareL={props.compareL}
      compareR={props.compareR}
      compareId={props.compareId}
      showDiff={props.showDiff}
      contextPath="mid"
      majorKey="dropsSequence"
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
  refresh
});
</script>
<style lang="less"></style>
