<template>
  <component :is='_renderPaymentContractTemplateList'></component>
</template>

<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy
const props = defineProps({})

const state = reactive({
})

const formReady = (voList) => {
  _this.voList = voList
}

const dataReady = (voList) => {
  _this.voList = voList
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const _renderPaymentContractTemplateList = () => {
  return (
      <DataTable
         dataFormId="payment-ContractTemplate"
         formReady={formReady}
         dataReady={dataReady}
         contextPath="after"
         params={{}}
      />
  )
}
</script>
<style lang='less'>
</style>

