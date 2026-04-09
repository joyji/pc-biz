<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>


const props = defineProps(['supplierId']);

let _this  = getCurrentInstance().proxy;
let insThis = {}
const formReady = (voList) => {
  insThis.voList = voList;
}

const _render = () => {
  return (
    <Fieldset legend="供应商特殊事项">
      <DataTable
        dataFormId="credit-SupEventList"
        contextPath="pre"
        formReady={formReady}
        params={{ supId: props.supplierId }}
        reading={true}
      />
    </Fieldset>
  )
}
</script>
