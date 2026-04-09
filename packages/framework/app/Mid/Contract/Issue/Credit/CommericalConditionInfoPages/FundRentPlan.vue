<template>
  <component :is="_renderFundRentPlan"></component>
</template>

<script lang="jsx" setup>

import {onUnmounted} from "vue";

const props = defineProps(["param", "reading","simpleTable",'compareL','compareR','compareId','showDiff','compare','originalContractApplyId','isChange','isCompare','contractApplyId','ready']);
let _this  = getCurrentInstance().proxy;
let insThis = {}
insThis.projManageId = props.param.projManageId;
insThis.relationType = props.param.relationType;
insThis.relationId = props.param.relationId;
insThis.pushProjAmt = props.param.pushProjAmt;
const state = reactive({
  readOnly: props.reading,
  isReady:false
});

onUnmounted(() =>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
  Object.keys(state).map(key => {
    state[key] = null
  })
})


const formReady = (voList) => {
  insThis.voList = voList;
  insThis.voList.setColumnWidth(['rentList'],'50px');
  // insThis.voList.addButton(
  //   [{
  //     selectBind: true,
  //     
  //     name: langData.base.appframe.system.delete,
  //     onClick: deleteFundRentPlan
  //   }]
  // )
};

const dataReady = (voList) => {
  state.isReady = true;
  props.ready&&props.ready()
  if(props.showDiff) {
    insThis.voList.getData().forEach(record => {
      if (record.operateType === 'add'){
        insThis.voList.setRowClass(record.rentList, 'ro-table-diff-add')
      }
      if (record.operateType === 'delete'){
        insThis.voList.setRowClass(record.rentList, 'ro-table-diff-delete')
      }
    })
  }
};

const deleteFundRentPlan = () => {
  const selectedRows = insThis.voList.getSelectedRows();
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: langData.base.appframe.system.areYouSureYouDeleteTheseInstitutions,
    onOk: () => {
      insThis.voList.deleteRows(selectedRows);
    },
    onCancel() {},
  });
};

const refresh = () => {
  insThis.voList.refresh();
};

const _renderFundRentPlan = () => {
  return (
    <DataTable
      noCard
      dataFormId="contractissue-FundRentPlan"
      formReady={formReady}
      dataReady={dataReady}
      // showPagination={false}

      contextPath="mid"
      params={{
        isChange: props.isChange,
        originalContractApplyId: props.originalContractApplyId,
        contractApplyId: props.contractApplyId? props.contractApplyId: props?.param?.contractApplyId
      }}
      reading={state.readOnly}
      enableTotal
      simpleTable={props.simpleTable}
      majorKey="rentList"
      compareL={props.compareL}
      compareR={props.compareR}
      compareId={props.compareId}
      showDiff={props.showDiff}
      pageSize={0}
      scroll={{x:1100,y:470}}
    />
  );
};
defineExpose({
  // 暴露方法供父组件调用
  refresh,
  isReady:()=>state.isReady
});
</script>
<style lang="less"></style>
