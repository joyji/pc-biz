<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

const props = defineProps(['contractApplyId', 'contractStage', 'contractFollowInfoRef']);

const _this  = getCurrentInstance().proxy;
let insThis = {}
const formReady = (voList) => {
  insThis.voList = voList;
}

const dataReady = () => {
  // 跟踪信息中的isShowLicenseStatus函数
  props.contractFollowInfoRef?.value && props.contractFollowInfoRef?.value.isShowLicenseStatus();
}

const _render = () => {
  return (
    <Fieldset legend="其他信息">
      <DetailInfo
        dataFormId="contractledger-ContractOtherInfo"
        formReady={formReady}
        dataReady={dataReady}
        contextPath="after"
        params={{ contractApplyId: props.contractApplyId, contractStage: props.contractStage }}
      />
    </Fieldset>
  )
}

defineExpose({
  insThis
})
</script>
