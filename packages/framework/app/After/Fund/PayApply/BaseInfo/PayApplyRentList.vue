<template>
  <component :is="_render"></component>
</template>

<script lang="jsx" setup>
import { DataTable } from "@amix/components";


let _this = getCurrentInstance().proxy;
let insThis = {}
const props = defineProps(['contractApplyId', 'contractId', 'stage', 'payId', 'readOnly']);

const state = reactive({});

const formReady = (voList) => {
  insThis.voList = voList;
  insThis.voList.addButton([
    {
      name: '租金实收明细',
      type: 'primary',
      onClick: openRentDetail
    },
  ]);
  insThis.voList.setColumnTemplate("warnMessage", (text, record, i) => {
    if (text) {
      return (
        <span style="color: red">
          {text}
        </span>
      )
    }
  })
  insThis.voList.setColumnWidth(['seqNo','deductRemark'],'40px')
  insThis.voList.setColumnWidth(['warnMessage','penaltyAmt','banlancePenalty','banlanceAmt','banlanceCapital','banlanceInterest'],'70px')

  insThis.voList.setColFixed([ 'seqNo'], 'left')
}

const openRentDetail = () => {
  _this.$openModal(
    <DataTable
      dataFormId="contractledger-FundRentRecieved"
      contextPath="after"
      enableTotal
      params={{ contractId: props.contractId, contractApplyId: props.contractApplyId, contractStage: props.stage }}
    />, {
    defaultButton: false,
    title: '租金实收明细',
    width: '80%',
    onOk: (modal, component, btn) => {
      modal.close();
    },
    onCancel: (a, b) => {
    }
  });
}

const _render = () => {
  return (
    <div>
      <DataTable
        dataFormId="payapply-PayApplyRentList"
        formReady={formReady}
        hiddenSerial={true}
        closeSelection={true}
        enableTotal
        params={{
          contractId: props.contractId,
          stage: props.stage,
        }}
        contextPath={"after"}
        pageSize={0}
        scroll={{y:420}}
      />
    </div>
  )
}
</script>
