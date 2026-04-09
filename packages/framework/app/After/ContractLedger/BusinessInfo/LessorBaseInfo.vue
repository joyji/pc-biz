<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>


const props = defineProps(['contractApplyId', 'contractStage']);

let _this  = getCurrentInstance().proxy;

const formReady = (voList) => {
  _this.voList = voList;
}

const _render = () => {
  return (
    <Fieldset legend="出租方基本信息（甲方）">
      <DetailInfo
        dataFormId="contractledger-LessorBaseInfo"
        formReady={formReady}
        contextPath="after"
        params={{ contractApplyId: props.contractApplyId, contractStage: props.contractStage }}
      />
    </Fieldset>
  )
}
</script>
