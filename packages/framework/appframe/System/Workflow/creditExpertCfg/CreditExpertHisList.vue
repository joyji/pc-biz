<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import CreditExpertListSingle from './CreditExpertListSingle.vue'

let _this  = getCurrentInstance().proxy
const props = defineProps({
})

const state = reactive({
})

const formReady = (voList) => {
  _this.voList = voList
}

const dataReady = (voList) => {
};

const tableRefresh = () => {
  _this.voList.refresh()
}

const _render = () => {
  return (
      <DataTable
         dataFormId="credit-CreditExpertList_his"
         formReady={formReady}
         dataReady={dataReady}
         pageSize={15}
         selectionType={"multiple"}
         params={{}}
         contextPath="pre"
         autoScroll={true}
      />
  )
}
</script>
<style lang='less'>
</style>

