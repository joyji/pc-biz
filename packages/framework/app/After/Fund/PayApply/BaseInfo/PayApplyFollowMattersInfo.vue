<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">

const props = defineProps(['contractId', 'stage', 'payId', 'readOnly', 'taskDefKey', 'followId']);

const _this = getCurrentInstance().proxy;
let insThis = {}
const state = reactive({});

const formReady = (voinfo) => {
  insThis.voinfo = voinfo;

  if ((props.taskDefKey === 'PayApplyFlow_02' || props.taskDefKey === 'PayApplyFlow_05') && !props.readOnly) {
    insThis.voinfo.setValueReadonly('remarks', false);
  } else {
    insThis.voinfo.setValueReadonly('remarks', true);
  }
}

const dataReady = (voinfo) => {
  insThis.voinfo = voinfo;

  const acceptanceStatus = insThis.voinfo.getValue('acceptanceStatus');
  if (acceptanceStatus !== 'Accepted') {
    insThis.voinfo.setItemVisible('acceptanceDate', false);
  } else {
    insThis.voinfo.setItemVisible('acceptanceDate', true);
  }

  const invoiceStatus = insThis.voinfo.getValue('invoiceStatus');
  if (invoiceStatus !== 'ObtainedPaper' && invoiceStatus !== 'ObtainedElectron' && invoiceStatus !== 'ObtainedStamp' && invoiceStatus !== 'ObtainedCopy') {
    insThis.voinfo.setItemVisible('invoiceDate', false);
  } else {
    insThis.voinfo.setItemVisible('invoiceDate', true);
  }

  const licenseStatus = insThis.voinfo.getValue('licenseStatus');
  if (licenseStatus !== 'Obtained') {
    insThis.voinfo.setItemVisible('licenseDate', false);
  } else {
    insThis.voinfo.setItemVisible('licenseDate', true);
  }

  const receivableAmt = insThis.voinfo.getValue('receivableAmt');
  console.log(receivableAmt);
  if (receivableAmt) {
    insThis.voinfo.setItemVisible('receivableAmt', true);
    insThis.voinfo.setItemVisible('paidAmt', true);
  } else {
    insThis.voinfo.setItemVisible('receivableAmt', false);
    insThis.voinfo.setItemVisible('paidAmt', false);
  }

  const paidAmt = insThis.voinfo.getValue('paidAmt');
  console.log(paidAmt);
  if (paidAmt) {
    insThis.voinfo.setItemVisible('paymentDate', true);
  } else {
    insThis.voinfo.setItemVisible('paymentDate', false);
  }

}

const saveData = () => {
  return insThis.voinfo.saveData();
}

const saveWithoutValidate = () => {
  return insThis.voinfo.saveWithoutValidate();
}

const render = () => {
  return (
    <div>
      <DetailInfo
        dataFormId="payapply-PayApplyFollowMattersInfo"
        params={{
          contractId: props.contractId,
          followId: props.followId,
          stage: props.stage
        }}
        formReady={formReady}
        dataReady={dataReady}
        saveMessageEnable={false}
        contextPath={"after"}
      />
    </div>
  )
}

defineExpose({
  saveData,
  saveWithoutValidate
})
</script>
