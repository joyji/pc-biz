<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import {Message} from "@amix/components";
import { openCustDetailPage } from'@/hooks/useAfterApiHook';
const props = defineProps(['contractApplyId', 'contractStage']);

let _this  = getCurrentInstance().proxy;
let insThis = {}
const formReady = (voList) => {
  insThis.voList = voList;
  insThis.voList.setColumnTemplate(insThis.guarantorNameFunction.code, insThis.guarantorNameFunction.cb);

}

insThis.guarantorNameFunction = {
  code: "guarantorName",
  cb: (text, record, i) => {
    return (
        <a onClick={() => clickGuarantorName(record)}>{text}</a>
    )
  }
}
const clickGuarantorName = (record) => {
  openCustDetailPage(_this,record.guarantorId)
}

const _render = () => {
  return (
    <Fieldset legend="担保信息">
      <DataTable
        dataFormId="contractledger-GuarenteeInformation"
        formReady={formReady}
        enableTotal
        contextPath="after"
        params={{ contractApplyId: props.contractApplyId, contractStage: props.contractStage }}
      />
    </Fieldset>
  )
}
</script>
