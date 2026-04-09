<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

const props = defineProps(['contractApplyId','contractStage', 'leaseListRef']);

const _this  = getCurrentInstance().proxy;
let insThis = {}
const formReady = (voList) => {
  insThis.voList = voList;
}

const dataReady = () => {
  // 租赁物信息中的isShowTable函数
  props.leaseListRef?.value && props.leaseListRef?.value.isShowTable();
  // 租赁物信息中的showDeviceReg函数
  props.leaseListRef?.value && props.leaseListRef?.value.showDeviceReg();
}

const _render = () => {
  return (
    <Fieldset legend="其他信息">
      <DetailInfo
        dataFormId="contractledger-CreditOtherInfo"
        formReady={formReady}
        dataReady={dataReady}
        contextPath="after"
        params={{ contractApplyId: props.contractApplyId, contractStage: props.contractStage}}
      />
    </Fieldset>
  )
}

defineExpose({
  insThis
})
</script>
