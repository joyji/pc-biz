<template>
  <component :is='_renderLicenceHist'></component>
</template>

<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy
const props = defineProps(["param", "reading"])
_this.licenceType  = props.param.licenceType 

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

const _renderLicenceHist = () => {
  return (
      <DataTable
         dataFormId="credit-LicenceHistList"
         formReady={formReady}
         dataReady={dataReady}
         pageSize={10}
         params={{licenceType:props.param.licenceType}}
         contextPath={'pre'}
      />
  )
}
</script>
<style lang='less'>
</style>

