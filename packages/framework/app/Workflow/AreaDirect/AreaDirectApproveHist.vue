<template>
  <component :is='_renderAreaDirectApproveHist'></component>
</template>

<script lang="jsx" setup>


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

const _renderAreaDirectApproveHist = () => {
  return (
      <DataTable
         dataFormId="creditconfig-AreaDirectApproveHist"
         formReady={formReady}
         dataReady={dataReady}
         pageSize={10}
         params={{}}
      />
  )
}
</script>
<style lang='less'>
</style>

