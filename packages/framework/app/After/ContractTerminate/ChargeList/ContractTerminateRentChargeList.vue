<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>


const _this  = getCurrentInstance().proxy;

const props = defineProps(['data', 'param','newContractApplyId', 'contractApplyId']);

const state = reactive({});

const dataReady = (voList) => {
  _this.voList = voList;
  _this.voList.setColumnWidth(['redRushFlag', 'seqNo', 'verificationTimes'], '70px');
}

const render = () => {
  return (
    <Fieldset legend={"租金计划收款明细（变更前）"} showArrow={true}>
      <DataTable
        dataFormId="terminate-ContractTerminateRentChargeList"
        params={{ contractApplyId: props.contractApplyId, newContractApplyId: props.newContractApplyId }}
        dataReady={dataReady}
        enableSubTotal
        contextPath="after"
        pageSize={0}
         scroll={{y:240}}
      />
    </Fieldset>
  )
}
</script>
