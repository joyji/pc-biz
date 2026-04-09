<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

let insThis = {}
const props = defineProps(['contractApplyId', 'contractStage']);

let _this  = getCurrentInstance().proxy;
const formReady = (voList) => {
  insThis.voList = voList
  insThis.voList.setColumnTemplate('fileName', (text, record, i) => {
      return <a onClick={() => downLoadFile(text, record, i)}>{text}</a>;
  });
}

const downLoadFile=(text, record, i)=>{
     _this.$rest.download(`/file/opr/downloadFileByFileId/${record.fileId}`, 'get' ,undefined,undefined,undefined,'config');
 }


const _render = () => {
  return (
    <Fieldset legend="抵质押物信息">
      <DataTable
        dataFormId="contractledger-CollateralInfo"
        contextPath="after"
        formReady={formReady}
        enableTotal
        params={{ contractApplyId: props.contractApplyId, contractStage: props.contractStage }}
      />
    </Fieldset>
  )
}
</script>
