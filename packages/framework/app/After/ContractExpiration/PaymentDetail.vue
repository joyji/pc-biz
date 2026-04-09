<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy;
const props = defineProps(['param']);

const state = reactive({})

const capitalFormReady = (voList) => {
  _this.capitalVoList = voList

  console.log('capitalFormReady===========>' + JSON.stringify(props.param.record.contractApplyId))
}

const capitalDataReady = (voList) => {
   _this.capitalVoList.setColumnWidth(['redRushFlag', 'capitalDirection'], '90px');
   _this.capitalVoList.setColumnWidth(['seqNo'], '40px');
};

const rentFormReady = (voList) => {
  _this.rentVoList = voList
}

const rentDataReady = (voList) => {
};


const _render = () => {
  return <div>
    <Fieldset legend="资金计划收付明细">
      <DataTable
        dataFormId="contractledger-FundFundRecieved"
        formReady={capitalFormReady}
        dataReady={capitalDataReady}
        contextPath="after"
        enableTotal
        params={{ contractId: props.param.contractId, contractApplyId: props.param.record.contractApplyId, contractStage: '1' }}
        pageSize={0}
        scroll={{y:240}}
      />
    </Fieldset>
    <Fieldset legend="租金计划收款明细">
      <DataTable
        dataFormId="contractledger-FundRentRecieved"
        formReady={rentFormReady}
        dataReady={rentDataReady}
        contextPath="after"
        enableTotal
        params={{ contractId: props.param.contractId, contractApplyId: props.param.record.contractApplyId, contractStage: '1' }}
        pageSize={0}
        scroll={{y:240}}
      />
    </Fieldset>

  </div>
}
</script>