<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>


const props = defineProps(['contractApplyId', 'contractStage', 'contractId']);

let _this  = getCurrentInstance().proxy;

const formReady = (voList) => {
  _this.voList = voList;
  _this.voList.setColumnWidth(['seqNo'],'40px')
  _this.voList.setColumnWidth(['redRushFlag'],'90px')
  _this.voList.setColumnWidth(['capitalScheduleType','capitalDirection','statementNo'],'70px')
  _this.voList.setColumnWidth(['scheduleDate','scheduleAmt'],'100px')
}

const _render = () => {
  return (
    <Fieldset legend="资金计划收付明细">
      <DataTable
        dataFormId="contractledger-FundFundRecieved"
        formReady={formReady}
        contextPath="after"
        pageSize={0}
        scroll={{y:700}}
        params={{ contractId: props.contractId, contractApplyId: props.contractApplyId,contractStage: props.contractStage }}
      />
    </Fieldset>
  )
}
</script>
