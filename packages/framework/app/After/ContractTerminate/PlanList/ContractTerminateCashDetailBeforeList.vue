<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy;

const props = defineProps(['data', 'param', 'contractApplyId']);

const state = reactive({});

const dataReady = (voList) => {
  _this.voList = voList;
}

const render = () => {
  return (
    <Fieldset legend={"现金流（变更前）"} showArrow={true}>
      <DataTable
        dataFormId="terminate-ContractTerminateCashDetailBeforeList"
        params={{ contractApplyId: props.contractApplyId }}
        dataReady={dataReady}
        contextPath="after"
        pageSize={0}
        scroll={{y:240}}
      />
    </Fieldset>
  )
}
</script>
